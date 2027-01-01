"use client";

import { useState } from "react";
import {
  Plus,
  Trash2,
  Save,
  Send,
  Lock,
  CheckCircle2,
  EyeOff,
} from "lucide-react";
import type { MidPointDTO, ProgramPermissions } from "./types";
import { computeMidPointScores, getSuccessScale } from "@/lib/scoring";

interface EvalLevel3Row {
  target: string;
  result: string;
}

const PERCEPTION_QUESTIONS = [
  { key: "q1Overall", label: "1. Bagaimana pengalaman Anda secara keseluruhan dengan program mentoring sejauh ini?" },
  { key: "q2Resources", label: "2. Apakah sumber daya yang Anda butuhkan untuk program mentoring sudah terpenuhi?" },
  { key: "q3Relationship", label: "3. Apakah Anda dan mentee berhasil membangun hubungan kerja yang nyaman?" },
  { key: "q4Collaboration", label: "4. Dengan action plan yang dikerjakan Mentee, dapat membantu Anda bekerja sama?" },
  { key: "q5LogHelpful", label: "5. Apakah menurut Anda Mentoring Log dan Action Plan membantu menjaga pertemuan tetap terarah?" },
  { key: "q6Additional", label: "6. Komentar tambahan Anda:" },
] as const;

export default function MidPointTab({
  programId,
  midPoint,
  permissions,
  onReload,
}: {
  programId: string;
  midPoint: MidPointDTO | null;
  permissions: ProgramPermissions;
  onReload: () => Promise<void>;
}) {
  const canEdit = permissions.canEditMentorFields;

  // If Mentee and Mentor hasn't submitted MidPoint yet
  if (!canEdit && !midPoint) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
        <EyeOff className="w-8 h-8 text-slate-300 mx-auto" />
        <h3 className="text-sm font-bold text-slate-700">
          Evaluasi Mid-Point Belum Disubmit oleh Mentor
        </h3>
        <p className="text-xs text-slate-500 max-w-md mx-auto">
          Hasil penilaian Mid-Point akan muncul otomatis di sini setelah Mentor
          menyelesaikan dan mengirimkannya.
        </p>
      </div>
    );
  }

  let parsedEval: EvalLevel3Row[] = [];
  try {
    parsedEval = JSON.parse(midPoint?.evalLevel3Json || "[]");
  } catch {
    parsedEval = [];
  }

  const [date, setDate] = useState(
    midPoint?.date || new Date().toISOString().slice(0, 10)
  );
  const [evalLevel3, setEvalLevel3] = useState<EvalLevel3Row[]>(parsedEval);
  const [form, setForm] = useState({
    q1Overall: midPoint?.q1Overall || "",
    q2Resources: midPoint?.q2Resources || "",
    q3Relationship: midPoint?.q3Relationship || "",
    q4Collaboration: midPoint?.q4Collaboration || "",
    q5LogHelpful: midPoint?.q5LogHelpful || "",
    q6Additional: midPoint?.q6Additional || "",
    att1: midPoint?.att1 || 0,
    att2: midPoint?.att2 || 0,
    att3: midPoint?.att3 || 0,
    disc1: midPoint?.disc1 || 0,
    disc2: midPoint?.disc2 || 0,
    disc3: midPoint?.disc3 || 0,
    beh1: midPoint?.beh1 || 0,
    beh2: midPoint?.beh2 || 0,
    beh3: midPoint?.beh3 || 0,
    summaryNote: midPoint?.summaryNote || "",
  });

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const scores = computeMidPointScores(form);
  const scale = getSuccessScale(scores.overallAvg);

  async function saveWithStatus(status: "DRAFT" | "SUBMITTED") {
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/programs/${programId}/mid-point`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          status,
          evalLevel3,
          ...form,
        }),
      });
      if (res.ok) {
        setSavedMsg(
          status === "SUBMITTED"
            ? "Mid-Point telah disubmit dan skor kini terlihat oleh Mentee."
            : "Draft Mid-Point tersimpan."
        );
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              3. Evaluasi Mid-Point
            </h2>
            {midPoint && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  midPoint.status === "SUBMITTED"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {midPoint.status === "SUBMITTED" ? "Submitted" : "Draft"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Penilaian pertengahan program untuk Kehadiran, Kedisiplinan, dan
            Perubahan Perilaku (skala 1–5).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            disabled={!canEdit}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
          />
          {canEdit && (
            <>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveWithStatus("DRAFT")}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5" />
                Simpan Draft
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => saveWithStatus("SUBMITTED")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5 text-[#F5C400]" />
                Submit & Publikasikan ke Mentee
              </button>
            </>
          )}
        </div>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      {/* A. Evaluasi Training Level 3 */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B4EA2]">
            A. Evaluasi Training Level 3 — Pencapaian Target Kinerja / Kompetensi
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() =>
                setEvalLevel3([
                  ...evalLevel3,
                  { target: "", result: "TERPENUHI" },
                ])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#0B4EA2] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Target
            </button>
          )}
        </div>

        {evalLevel3.length === 0 ? (
          <p className="text-xs text-slate-400">
            Belum ada target kompetensi yang dievaluasi.
          </p>
        ) : (
          <div className="space-y-2">
            {evalLevel3.map((row, idx) => (
              <div
                key={idx}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  disabled={!canEdit}
                  value={row.target}
                  onChange={(e) =>
                    setEvalLevel3(
                      evalLevel3.map((x, i) =>
                        i === idx ? { ...x, target: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Peningkatan kinerja / kompetensi yang ditargetkan..."
                  className="md:col-span-8 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
                <select
                  disabled={!canEdit}
                  value={row.result}
                  onChange={(e) =>
                    setEvalLevel3(
                      evalLevel3.map((x, i) =>
                        i === idx ? { ...x, result: e.target.value } : x
                      )
                    )
                  }
                  className="md:col-span-3 px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                >
                  <option value="TERPENUHI">Terpenuhi</option>
                  <option value="TIDAK_TERPENUHI">Tidak Terpenuhi</option>
                  <option value="BUTUH_WAKTU">
                    Butuh Waktu Tambahan (→ Action Plan 2)
                  </option>
                </select>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setEvalLevel3(evalLevel3.filter((_, i) => i !== idx))
                    }
                    className="md:col-span-1 p-1.5 text-slate-400 hover:text-rose-600 justify-self-end cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* B. Persepsi Terhadap Program (Internal Mentor & Admin/HR only) */}
      {permissions.canSeeInternal && (
        <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-bold text-[#0B4EA2]">
              B. Persepsi Mentor Terhadap Program
            </h3>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
              <Lock className="w-3 h-3" /> Internal Mentor & Admin/HR (Tidak
              terlihat Mentee)
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {PERCEPTION_QUESTIONS.map((q) => (
              <div key={q.key}>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {q.label}
                </label>
                <textarea
                  rows={2}
                  disabled={!canEdit}
                  value={form[q.key]}
                  onChange={(e) =>
                    setForm({ ...form, [q.key]: e.target.value })
                  }
                  className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* C. Evaluasi Kuantitatif (Skala 1-5) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-[#0B4EA2]">
              C. Evaluasi Kuantitatif Mid-Point (Skala 1 – 5)
            </h3>
            <p className="text-[11px] text-slate-500">
              1 = Sangat Buruk · 2 = Buruk · 3 = Cukup · 4 = Baik · 5 = Sangat
              Baik
            </p>
          </div>
          <div className={`px-4 py-2 rounded-xl border ${scale.bgClass}`}>
            <p className="text-[10px] font-bold uppercase text-slate-500">
              Hasil Keseluruhan
            </p>
            <p className={`text-base font-bold ${scale.colorClass}`}>
              {scores.overallAvg > 0
                ? `${scores.overallAvg} — ${scale.label}`
                : "Belum Dinilai"}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* 1. Kehadiran */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-slate-700">
                1. Tingkat Kehadiran
              </h4>
              <span className="text-xs font-bold text-[#0B4EA2]">
                Rata-rata: {scores.attendanceAvg}
              </span>
            </div>
            {[
              { k: "att1" as const, l: "Kehadiran mentee dalam sesi mentoring" },
              { k: "att2" as const, l: "Memberi konfirmasi saat berhalangan hadir" },
              { k: "att3" as const, l: "Dampak ketepatan kehadiran pada sesi" },
            ].map((item) => (
              <div key={item.k} className="flex items-center justify-between gap-2">
                <label className="text-xs text-slate-600">{item.l}</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step="0.1"
                  disabled={!canEdit}
                  value={form[item.k]}
                  onChange={(e) =>
                    setForm({ ...form, [item.k]: Number(e.target.value) })
                  }
                  className="w-16 px-2 py-1 text-center text-xs font-bold rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>

          {/* 2. Kedisiplinan */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-slate-700">
                2. Kedisiplinan
              </h4>
              <span className="text-xs font-bold text-[#0B4EA2]">
                Rata-rata: {scores.disciplineAvg}
              </span>
            </div>
            {[
              { k: "disc1" as const, l: "Datang tepat waktu pada sesi mentoring" },
              { k: "disc2" as const, l: "Konsisten menyelesaikan tugas tepat waktu" },
              { k: "disc3" as const, l: "Patuh terhadap aturan & komitmen mentoring" },
            ].map((item) => (
              <div key={item.k} className="flex items-center justify-between gap-2">
                <label className="text-xs text-slate-600">{item.l}</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step="0.1"
                  disabled={!canEdit}
                  value={form[item.k]}
                  onChange={(e) =>
                    setForm({ ...form, [item.k]: Number(e.target.value) })
                  }
                  className="w-16 px-2 py-1 text-center text-xs font-bold rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>

          {/* 3. Perubahan Perilaku */}
          <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase text-slate-700">
                3. Perubahan Perilaku
              </h4>
              <span className="text-xs font-bold text-[#0B4EA2]">
                Rata-rata: {scores.behaviorAvg}
              </span>
            </div>
            {[
              { k: "beh1" as const, l: "Perkembangan komunikasi (aktif bertanya/diskusi)" },
              { k: "beh2" as const, l: "Peningkatan rasa percaya diri menyampaikan ide" },
              { k: "beh3" as const, l: "Perubahan sikap belajar (terbuka, antusias)" },
            ].map((item) => (
              <div key={item.k} className="flex items-center justify-between gap-2">
                <label className="text-xs text-slate-600">{item.l}</label>
                <input
                  type="number"
                  min={0}
                  max={5}
                  step="0.1"
                  disabled={!canEdit}
                  value={form[item.k]}
                  onChange={(e) =>
                    setForm({ ...form, [item.k]: Number(e.target.value) })
                  }
                  className="w-16 px-2 py-1 text-center text-xs font-bold rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 mb-1">
            Ringkasan & Catatan Evaluasi Mid-Point (Terlihat oleh Mentee setelah
            disubmit)
          </label>
          <textarea
            rows={3}
            disabled={!canEdit}
            value={form.summaryNote}
            onChange={(e) => setForm({ ...form, summaryNote: e.target.value })}
            placeholder="Tuliskan ringkasan capaian dan area yang perlu ditingkatkan..."
            className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
          />
        </div>
      </div>
    </div>
  );
}
