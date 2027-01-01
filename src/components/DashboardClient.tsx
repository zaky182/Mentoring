"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  FileSpreadsheet,
  Printer,
  CheckCircle2,
  Clock,
  Award,
  Star,
  BookOpen,
  Search,
  Users,
  X,
} from "lucide-react";
import type { CurrentUserDTO } from "./AppShell";
import {
  avgNonZero,
  computeMidPointScores,
  computePostTestAnalysis,
  getSuccessScale,
  STAGE_LABELS,
} from "@/lib/scoring";

interface ProgramSummary {
  id: string;
  title: string;
  period: string;
  status: string;
  currentStage: number;
  mentorId: string;
  menteeId: string;
  mentor: { id: string; nrp: string; name: string; jabatan: string; penempatan: string };
  mentee: { id: string; nrp: string; name: string; jabatan: string; penempatan: string };
  discoverYou: { preTestScore: number | null; date: string } | null;
  midPoint: {
    status: string;
    att1: number;
    att2: number;
    att3: number;
    disc1: number;
    disc2: number;
    disc3: number;
    beh1: number;
    beh2: number;
    beh3: number;
  } | null;
  finalReview: {
    status: string;
    postTestScore: number | null;
    remedialScore: number | null;
    finalAttendance: number | null;
    finalDiscipline: number | null;
    finalBehavior: number | null;
  } | null;
  menteeSurvey: {
    experienceScore: number;
    programSatisfactionScore: number;
  } | null;
  _count: { logs: number; actionPlans: number };
}

interface SimpleUser {
  id: string;
  nrp: string;
  name: string;
  jabatan: string;
  penempatan: string;
  role: string;
  isAdmin: boolean;
}

function roleLabel(role: string, isAdmin: boolean) {
  if (isAdmin || role === "ADMIN") return "Admin/HR";
  if (role === "MENTOR") return "Mentor";
  if (role === "BOTH") return "Mentor & Mentee";
  return "Mentee";
}

export default function DashboardClient({
  currentUser,
}: {
  currentUser: CurrentUserDTO;
}) {
  const [programs, setPrograms] = useState<ProgramSummary[]>([]);
  const [users, setUsers] = useState<SimpleUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<"ALL" | "MENTOR" | "MENTEE">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "COMPLETED">("ALL");

  // Create program modal
  const [showCreate, setShowCreate] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newPeriod, setNewPeriod] = useState("2025 - 2026");
  const [newMentorId, setNewMentorId] = useState(currentUser.id);
  const [newMenteeId, setNewMenteeId] = useState("");
  const [creating, setCreating] = useState(false);
  const [createErr, setCreateErr] = useState("");

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const [pRes, uRes] = await Promise.all([
        fetch("/api/programs"),
        fetch("/api/users"),
      ]);
      if (pRes.ok) {
        const d = await pRes.json();
        setPrograms(d.programs || []);
      }
      if (uRes.ok) {
        const d = await uRes.json();
        setUsers(d.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  useEffect(() => {
    if (!showCreate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowCreate(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showCreate]);

  async function handleCreateProgram(e: React.FormEvent) {
    e.preventDefault();
    setCreateErr("");
    setCreating(true);
    try {
      const res = await fetch("/api/programs", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: newTitle,
          period: newPeriod,
          mentorId: currentUser.isAdmin ? newMentorId : currentUser.id,
          menteeId: newMenteeId,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateErr(data.error || "Gagal membuat program.");
      } else {
        setShowCreate(false);
        setNewTitle("");
        setNewMenteeId("");
        await fetchData();
      }
    } finally {
      setCreating(false);
    }
  }

  const filtered = programs.filter((p) => {
    if (roleFilter === "MENTOR" && p.mentorId !== currentUser.id) return false;
    if (roleFilter === "MENTEE" && p.menteeId !== currentUser.id) return false;
    if (statusFilter !== "ALL" && p.status !== statusFilter) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      return (
        p.title.toLowerCase().includes(q) ||
        p.mentee.name.toLowerCase().includes(q) ||
        p.mentee.nrp.toLowerCase().includes(q) ||
        p.mentor.name.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Compute KPI metrics
  const totalCount = programs.length;
  const completedCount = programs.filter((p) => p.status === "COMPLETED").length;

  const successScores: number[] = [];
  const surveyScores: number[] = [];
  let passedCount = 0;
  let evaluatedPostCount = 0;

  programs.forEach((p) => {
    const finalAvg = p.finalReview
      ? avgNonZero([
          p.finalReview.finalAttendance,
          p.finalReview.finalDiscipline,
          p.finalReview.finalBehavior,
        ])
      : 0;
    const midAvg = p.midPoint ? computeMidPointScores(p.midPoint).overallAvg : 0;
    if (finalAvg > 0) successScores.push(finalAvg);
    else if (midAvg > 0) successScores.push(midAvg);

    if (p.menteeSurvey) {
      surveyScores.push(
        (p.menteeSurvey.experienceScore + p.menteeSurvey.programSatisfactionScore) / 2
      );
    }

    const postAnalysis = computePostTestAnalysis(
      p.discoverYou?.preTestScore,
      p.finalReview?.postTestScore,
      p.finalReview?.remedialScore
    );
    if (postAnalysis.effectivePost !== null) {
      evaluatedPostCount++;
      if (postAnalysis.passed) passedCount++;
    }
  });

  const avgSuccess =
    successScores.length > 0
      ? (successScores.reduce((a, b) => a + b, 0) / successScores.length).toFixed(2)
      : "-";
  const avgSurvey =
    surveyScores.length > 0
      ? (surveyScores.reduce((a, b) => a + b, 0) / surveyScores.length).toFixed(2)
      : "-";

  const isMentorForAny = programs.some((p) => p.mentorId === currentUser.id);
  const canCreateProgram =
    currentUser.isAdmin ||
    currentUser.role === "MENTOR" ||
    currentUser.role === "BOTH" ||
    isMentorForAny;

  const mentorCandidates = users.filter(
    (u) => u.role === "MENTOR" || u.role === "BOTH" || u.isAdmin
  );
  const menteeCandidates = users.filter(
    (u) =>
      (u.role === "MENTEE" || u.role === "BOTH" || !u.role) &&
      u.id !== (currentUser.isAdmin ? newMentorId : currentUser.id)
  );

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Dashboard Monitoring Mentoring
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Selamat datang, <strong className="text-slate-700">{currentUser.name}</strong>{" "}
            ({currentUser.penempatan || "RIUNG Mining Contractor"})
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {(currentUser.isAdmin || isMentorForAny) && (
            <a
              href="/api/export/excel"
              className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-sm font-semibold shadow-xs transition-colors"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              Export Excel HR
            </a>
          )}
          {canCreateProgram && (
            <button
              onClick={() => setShowCreate(true)}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-sm font-semibold shadow-xs transition-colors cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#F5C400]" />
              Program Mentoring Baru
            </button>
          )}
        </div>
      </div>

      {/* KPI Cards (consistent RIUNG Blue + Gold + Neutral palette) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-xl border border-slate-200 p-5 border-t-4 border-t-[#0B4EA2]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Total Program
            </span>
            <BookOpen aria-hidden="true" className="w-4 h-4 text-[#0B4EA2]" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">{totalCount}</p>
          <p className="text-xs text-slate-500 mt-1">
            {totalCount - completedCount} aktif · {completedCount} selesai
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 border-t-4 border-t-[#F5C400]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Rata-rata Keberhasilan
            </span>
            <Award aria-hidden="true" className="w-4 h-4 text-[#9a7b00]" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {avgSuccess}
            {avgSuccess !== "-" && (
              <span className="text-sm font-normal text-slate-400"> / 5.0</span>
            )}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Skala kehadiran, disiplin, perilaku
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 border-t-4 border-t-[#0B4EA2]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Kelulusan Post-Test
            </span>
            <CheckCircle2 aria-hidden="true" className="w-4 h-4 text-[#0B4EA2]" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {evaluatedPostCount > 0
              ? `${passedCount}/${evaluatedPostCount}`
              : "-"}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Standar kelulusan ≥ 80 (maks. 1x remedial)
          </p>
        </div>

        <div className="bg-white rounded-xl border border-slate-200 p-5 border-t-4 border-t-slate-400">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Kepuasan Mentee
            </span>
            <Star aria-hidden="true" className="w-4 h-4 text-slate-600" />
          </div>
          <p className="text-3xl font-bold text-slate-900 mt-2">
            {avgSurvey}
            {avgSurvey !== "-" && (
              <span className="text-sm font-normal text-slate-400"> / 5.0</span>
            )}
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Target survei kepuasan &gt; 3.51
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 flex flex-col md:flex-row gap-3 md:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari mentee, NRP, mentor, atau judul program..."
            className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {!currentUser.isAdmin && (
            <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-50 text-xs font-semibold">
              {(["ALL", "MENTOR", "MENTEE"] as const).map((r) => (
                <button
                  key={r}
                  onClick={() => setRoleFilter(r)}
                  className={`px-3 py-1.5 rounded-md cursor-pointer transition-colors ${
                    roleFilter === r
                      ? "bg-[#0B4EA2] text-white"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  {r === "ALL"
                    ? "Semua"
                    : r === "MENTOR"
                    ? "Sebagai Mentor"
                    : "Sebagai Mentee"}
                </button>
              ))}
            </div>
          )}

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(e.target.value as "ALL" | "ACTIVE" | "COMPLETED")
            }
            className="text-xs font-semibold rounded-lg border border-slate-300 px-3 py-2 bg-white text-slate-700"
          >
            <option value="ALL">Semua Status</option>
            <option value="ACTIVE">Sedang Berjalan</option>
            <option value="COMPLETED">Selesai</option>
          </select>
        </div>
      </div>

      {/* Program List */}
      {loading ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-500">
          Memuat data program mentoring...
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-12 text-center">
          <Users className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            Belum ada program mentoring yang sesuai filter.
          </p>
          <p className="text-xs text-slate-500 mt-1">
            Klik tombol &ldquo;Program Mentoring Baru&rdquo; untuk memulai pairing
            mentor dan mentee.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4">
          {filtered.map((p) => {
            const isMyMentee = p.mentorId === currentUser.id;
            const isMeAsMentee = p.menteeId === currentUser.id;
            const midAvg = p.midPoint
              ? computeMidPointScores(p.midPoint).overallAvg
              : 0;
            const finalAvg = p.finalReview
              ? avgNonZero([
                  p.finalReview.finalAttendance,
                  p.finalReview.finalDiscipline,
                  p.finalReview.finalBehavior,
                ])
              : 0;
            const displayScore = finalAvg > 0 ? Number(finalAvg.toFixed(2)) : midAvg;
            const scale = getSuccessScale(displayScore);
            const postAnalysis = computePostTestAnalysis(
              p.discoverYou?.preTestScore,
              p.finalReview?.postTestScore,
              p.finalReview?.remedialScore
            );

            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-slate-200 hover:border-[#0B4EA2]/50 transition-all shadow-xs p-5"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          p.status === "COMPLETED"
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-[#eaf2fc] text-[#0B4EA2]"
                        }`}
                      >
                        {p.status === "COMPLETED" ? (
                          <CheckCircle2 className="w-3 h-3" />
                        ) : (
                          <Clock className="w-3 h-3" />
                        )}
                        {p.status === "COMPLETED" ? "Selesai" : "Aktif"}
                      </span>
                      <span className="text-xs text-slate-500 font-medium">
                        Periode {p.period}
                      </span>
                      {!currentUser.isAdmin && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF9DB] text-[#8a6d00] border border-[#F5C400]/40">
                          {isMyMentee
                            ? "Peran Anda: Mentor"
                            : isMeAsMentee
                            ? "Peran Anda: Mentee"
                            : ""}
                        </span>
                      )}
                    </div>

                    <Link
                      href={`/programs/${p.id}`}
                      className="block text-lg font-bold text-slate-900 hover:text-[#0B4EA2] transition-colors"
                    >
                      {p.title}
                    </Link>

                    <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-xs text-slate-600">
                      <span>
                        Mentee:{" "}
                        <strong className="text-slate-900">
                          {p.mentee.name}
                        </strong>{" "}
                        <span className="text-slate-400">({p.mentee.nrp})</span>
                      </span>
                      <span>
                        Mentor:{" "}
                        <strong className="text-slate-900">
                          {p.mentor.name}
                        </strong>{" "}
                        <span className="text-slate-400">({p.mentor.nrp})</span>
                      </span>
                      <span>Log Sesi: {p._count.logs}</span>
                    </div>
                  </div>

                  {/* Right metrics & actions */}
                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="flex items-center gap-2">
                      <div className="text-right px-3 py-1.5 rounded-lg bg-slate-50 border border-slate-200">
                        <p className="text-[10px] uppercase font-semibold text-slate-400">
                          Pre → Post
                        </p>
                        <p className="text-xs font-bold text-slate-800">
                          {p.discoverYou?.preTestScore ?? "-"} →{" "}
                          {postAnalysis.effectivePost ?? "-"}
                        </p>
                      </div>

                      <div
                        className={`px-3 py-1.5 rounded-lg border text-right ${scale.bgClass}`}
                      >
                        <p className="text-[10px] uppercase font-semibold text-slate-500">
                          Skor
                        </p>
                        <p className={`text-xs font-bold ${scale.colorClass}`}>
                          {displayScore > 0 ? `${displayScore} · ${scale.shortLabel}` : "Belum Dinilai"}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Link
                        href={`/programs/${p.id}/report`}
                        title="Laporan PDF Siap Cetak"
                        aria-label={`Cetak laporan PDF ${p.title}`}
                        className="p-2.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-slate-600"
                      >
                        <Printer aria-hidden="true" className="w-4 h-4" />
                      </Link>
                      <Link
                        href={`/programs/${p.id}`}
                        className="inline-flex items-center px-3.5 py-2.5 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold transition-colors"
                      >
                        Buka Workspace
                      </Link>
                    </div>
                  </div>
                </div>

                {/* Unified 0-100% Progress Bar (RIUNG Gold -> Royal Blue) */}
                {(() => {
                  const pct = Math.round((p.currentStage / 5) * 100);
                  return (
                    <div className="mt-4 pt-3.5 border-t border-slate-100">
                      <div className="flex items-center justify-between text-[11px] mb-1.5">
                        <span className="font-semibold text-slate-600">
                          Tahap Saat Ini:{" "}
                          <span className="text-[#0B4EA2]">
                            {STAGE_LABELS[p.currentStage]}
                          </span>
                        </span>
                        <span className="font-semibold text-slate-500">
                          {pct}%
                        </span>
                      </div>
                      <div
                        className="h-2 w-full rounded-full bg-slate-200 overflow-hidden"
                        role="progressbar"
                        aria-valuenow={pct}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Progres ${p.title}: ${pct}%`}
                      >
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{
                            width: `${pct}%`,
                            backgroundImage:
                              "linear-gradient(90deg, #F5C400 0%, #FBBF24 25%, #3B82F6 68%, #0B4EA2 100%)",
                            backgroundSize: `${(100 / Math.max(pct, 1)) * 100}% 100%`,
                            backgroundPosition: "left center",
                          }}
                        />
                      </div>
                    </div>
                  );
                })()}
              </div>
            );
          })}
        </div>
      )}

      {/* Create Program Modal */}
      {showCreate && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-lg w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                Buat Program Mentoring Baru
              </h2>
              <button
                onClick={() => setShowCreate(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {createErr && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {createErr}
              </div>
            )}

            <form onSubmit={handleCreateProgram} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Judul / Fokus Program Mentoring
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Contoh: Pembuatan Laporan BPO Bulanan"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0B4EA2] focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Periode
                </label>
                <input
                  type="text"
                  required
                  value={newPeriod}
                  onChange={(e) => setNewPeriod(e.target.value)}
                  placeholder="2025 - 2026"
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 focus:ring-2 focus:ring-[#0B4EA2] focus:outline-none"
                />
              </div>

              {currentUser.isAdmin && (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Pilih Mentor
                  </label>
                  <select
                    required
                    value={newMentorId}
                    onChange={(e) => setNewMentorId(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                  >
                    <option value="">-- Pilih Mentor --</option>
                    {(mentorCandidates.length > 0 ? mentorCandidates : users).map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.nrp}) — [{roleLabel(u.role, u.isAdmin)}] {u.jabatan}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Pilih Mentee
                </label>
                <select
                  required
                  value={newMenteeId}
                  onChange={(e) => setNewMenteeId(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
                >
                  <option value="">-- Pilih Mentee --</option>
                  {(menteeCandidates.length > 0
                    ? menteeCandidates
                    : users.filter(
                        (u) =>
                          u.id !== (currentUser.isAdmin ? newMentorId : currentUser.id)
                      )
                  ).map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.nrp}) — [{roleLabel(u.role, u.isAdmin)}] {u.jabatan}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-sm font-semibold disabled:opacity-60 cursor-pointer"
                >
                  {creating ? "Menyimpan..." : "Buat Program"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
