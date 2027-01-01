"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Printer,
  ClipboardList,
  Compass,
  Target,
  BarChart3,
  Repeat,
  Award,
} from "lucide-react";
import type { ProgramDetailDTO, ProgramPermissions } from "./types";
import LogTab from "./LogTab";
import DiscoverTab from "./DiscoverTab";
import ActionPlanTab from "./ActionPlanTab";
import MidPointTab from "./MidPointTab";
import FinalReviewTab from "./FinalReviewTab";

const TABS = [
  { id: "log", label: "0. Mentoring Log", icon: ClipboardList },
  { id: "discover", label: "1. Discover You", icon: Compass },
  { id: "ap1", label: "2. Action Plan 1", icon: Target },
  { id: "midpoint", label: "3. Mid-Point", icon: BarChart3 },
  { id: "ap2", label: "4. Action Plan 2", icon: Repeat },
  { id: "final", label: "5. Final Review", icon: Award },
] as const;

type TabId = (typeof TABS)[number]["id"];

export default function ProgramWorkspace({ programId }: { programId: string }) {
  const [program, setProgram] = useState<ProgramDetailDTO | null>(null);
  const [permissions, setPermissions] = useState<ProgramPermissions | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState<TabId>("log");

  const loadProgram = useCallback(async () => {
    try {
      const res = await fetch(`/api/programs/${programId}`);
      if (!res.ok) {
        const d = await res.json();
        setError(d.error || "Gagal memuat program.");
        return;
      }
      const d = await res.json();
      setProgram(d.program);
      setPermissions(d.permissions);
    } finally {
      setLoading(false);
    }
  }, [programId]);

  useEffect(() => {
    loadProgram();
  }, [loadProgram]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-12 text-center text-sm text-slate-500">
        Memuat workspace mentoring...
      </div>
    );
  }

  if (error || !program || !permissions) {
    return (
      <div className="bg-white rounded-xl border border-rose-200 p-8 text-center space-y-3">
        <p className="text-sm font-semibold text-rose-700">
          {error || "Program tidak ditemukan."}
        </p>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4EA2] hover:underline"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Dashboard
        </Link>
      </div>
    );
  }

  const ap1 = program.actionPlans.find((a) => a.cycle === 1);
  const ap2 = program.actionPlans.find((a) => a.cycle === 2);

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb & Header */}
      <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-[#0B4EA2]"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Dashboard
          </Link>

          <div className="flex items-center gap-2">
            <span
              className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                program.status === "COMPLETED"
                  ? "bg-emerald-100 text-emerald-800"
                  : "bg-[#eaf2fc] text-[#0B4EA2]"
              }`}
            >
              {program.status === "COMPLETED" ? "Program Selesai" : "Aktif"}
            </span>
            <Link
              href={`/programs/${program.id}/report`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold"
            >
              <Printer className="w-3.5 h-3.5 text-[#F5C400]" />
              Laporan PDF (Cetak)
            </Link>
          </div>
        </div>

        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
            {program.title}
          </h1>
          <p className="text-xs text-slate-500 mt-0.5">
            Periode {program.period} · Penempatan:{" "}
            {program.mentee.penempatan || program.mentor.penempatan || "-"}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#0B4EA2]">
                Mentor
              </p>
              <p className="text-sm font-bold text-slate-900">
                {program.mentor.name}
              </p>
              <p className="text-xs text-slate-500">
                NRP {program.mentor.nrp} · {program.mentor.jabatan || "-"}
              </p>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-[#FEF9DB]/50 border border-[#F5C400]/50 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#8a6d00]">
                Mentee
              </p>
              <p className="text-sm font-bold text-slate-900">
                {program.mentee.name}
              </p>
              <p className="text-xs text-slate-600">
                NRP {program.mentee.nrp} · {program.mentee.jabatan || "-"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* 6-Stage Tab Bar */}
      <div className="flex overflow-x-auto gap-1.5 pb-1">
        {TABS.map((t) => {
          const Icon = t.icon;
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold whitespace-nowrap transition-all cursor-pointer border ${
                active
                  ? "bg-[#0B4EA2] text-white border-[#0B4EA2] shadow-sm"
                  : "bg-white text-slate-600 border-slate-200 hover:border-[#0B4EA2]/50 hover:text-[#0B4EA2]"
              }`}
            >
              <Icon
                className={`w-3.5 h-3.5 ${active ? "text-[#F5C400]" : ""}`}
              />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Active Tab Content */}
      <div>
        {activeTab === "log" && (
          <LogTab
            programId={program.id}
            logs={program.logs}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
        {activeTab === "discover" && (
          <DiscoverTab
            programId={program.id}
            discoverYou={program.discoverYou}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
        {activeTab === "ap1" && (
          <ActionPlanTab
            programId={program.id}
            cycle={1}
            actionPlan={ap1}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
        {activeTab === "midpoint" && (
          <MidPointTab
            programId={program.id}
            midPoint={program.midPoint}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
        {activeTab === "ap2" && (
          <ActionPlanTab
            programId={program.id}
            cycle={2}
            actionPlan={ap2}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
        {activeTab === "final" && (
          <FinalReviewTab
            programId={program.id}
            preTestScore={program.discoverYou?.preTestScore ?? null}
            finalReview={program.finalReview}
            menteeSurvey={program.menteeSurvey}
            permissions={permissions}
            onReload={loadProgram}
          />
        )}
      </div>
    </div>
  );
}
