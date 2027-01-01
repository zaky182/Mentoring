"use client";

import { useState } from "react";
import { Plus, Trash2, Save, CheckCircle2 } from "lucide-react";
import type {
  CompetencyItemDTO,
  DiscoverYouDTO,
  ProgramPermissions,
} from "./types";

const CATEGORIES = [
  { key: "PENGETAHUAN", label: "Pengetahuan", badge: "bg-blue-100 text-blue-800" },
  { key: "KETERAMPILAN", label: "Keterampilan", badge: "bg-amber-100 text-amber-800" },
  { key: "SIKAP", label: "Sikap", badge: "bg-emerald-100 text-emerald-800" },
];

export default function DiscoverTab({
  programId,
  discoverYou,
  permissions,
  onReload,
}: {
  programId: string;
  discoverYou: DiscoverYouDTO | null;
  permissions: ProgramPermissions;
  onReload: () => Promise<void>;
}) {
  const canEdit = permissions.canEditMentorFields;

  const [date, setDate] = useState(
    discoverYou?.date || new Date().toISOString().slice(0, 10)
  );
  const [preTestTitle, setPreTestTitle] = useState(
    discoverYou?.preTestTitle || ""
  );
  const [preTestScore, setPreTestScore] = useState<string>(
    discoverYou?.preTestScore !== null && discoverYou?.preTestScore !== undefined
      ? String(discoverYou.preTestScore)
      : ""
  );
  const [competencies, setCompetencies] = useState<CompetencyItemDTO[]>(
    discoverYou?.competencies?.length
      ? discoverYou.competencies
      : [
          {
            category: "PENGETAHUAN",
            aspectTitle: "",
            ownedCompetency: "",
            currentCondition: "",
          },
          {
            category: "KETERAMPILAN",
            aspectTitle: "",
            ownedCompetency: "",
            currentCondition: "",
          },
          {
            category: "SIKAP",
            aspectTitle: "",
            ownedCompetency: "",
            currentCondition: "",
          },
        ]
  );

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  function updateRow(idx: number, patch: Partial<CompetencyItemDTO>) {
    setCompetencies((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  }

  function addRow(category: string) {
    setCompetencies((prev) => [
      ...prev,
      { category, aspectTitle: "", ownedCompetency: "", currentCondition: "" },
    ]);
  }

  function removeRow(idx: number) {
    setCompetencies((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/programs/${programId}/discover-you`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          preTestTitle,
          preTestScore: preTestScore === "" ? null : Number(preTestScore),
          competencies,
        }),
      });
      if (res.ok) {
        setSavedMsg("Tahap 1. Discover You berhasil disimpan.");
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            1. Discover You — Analisis Kompetensi Awal & Pre-Test
          </h2>
          <p className="text-xs text-slate-500">
            Pemetaan kondisi awal mentee pada aspek Pengetahuan, Keterampilan,
            dan Sikap serta hasil Evaluasi Awal (Pre-Test).
          </p>
        </div>

        <div className="flex items-center gap-3">
          <input
            type="date"
            disabled={!canEdit}
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
          />
          {canEdit && (
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? "Menyimpan..." : "Simpan Discover You"}
            </button>
          )}
        </div>
      </div>

      {savedMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {savedMsg}
        </div>
      )}

      {/* A. Analisis Kompetensi Mentee */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h3 className="text-sm font-bold text-[#0B4EA2]">
            A. Analisis Kompetensi Mentee (Format V1)
          </h3>
          {canEdit && (
            <div className="flex flex-wrap gap-1.5">
              {CATEGORIES.map((c) => (
                <button
                  key={c.key}
                  type="button"
                  onClick={() => addRow(c.key)}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#0B4EA2] text-[11px] font-semibold text-slate-700 cursor-pointer"
                >
                  <Plus className="w-3 h-3" /> {c.label}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="space-y-3">
          {competencies.map((item, idx) => {
            const cat =
              CATEGORIES.find((c) => c.key === item.category) || CATEGORIES[0];
            return (
              <div
                key={idx}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/50 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${cat.badge}`}
                    >
                      {cat.label}
                    </span>
                    {canEdit && (
                      <select
                        value={item.category}
                        onChange={(e) =>
                          updateRow(idx, { category: e.target.value })
                        }
                        className="text-xs border border-slate-300 rounded-md px-2 py-0.5 bg-white"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c.key} value={c.key}>
                            {c.label}
                          </option>
                        ))}
                      </select>
                    )}
                  </div>
                  {canEdit && competencies.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(idx)}
                      className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Fokus / Topik Kompetensi
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={item.aspectTitle}
                      onChange={(e) =>
                        updateRow(idx, { aspectTitle: e.target.value })
                      }
                      placeholder="Misal: Planning & Scheduling"
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Kompetensi yang Dimiliki
                    </label>
                    <textarea
                      rows={2}
                      disabled={!canEdit}
                      value={item.ownedCompetency}
                      onChange={(e) =>
                        updateRow(idx, { ownedCompetency: e.target.value })
                      }
                      placeholder="Deskripsi kompetensi..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">
                      Kondisi Saat Ini
                    </label>
                    <textarea
                      rows={2}
                      disabled={!canEdit}
                      value={item.currentCondition}
                      onChange={(e) =>
                        updateRow(idx, { currentCondition: e.target.value })
                      }
                      placeholder="Kondisi aktual mentee saat awal mentoring..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* B. Evaluasi Kompetensi Awal (Pre-Test) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <h3 className="text-sm font-bold text-[#0B4EA2]">
          B. Evaluasi Kompetensi Awal (Pre-Test)
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="md:col-span-3">
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Judul & Metode Pre-Test
            </label>
            <textarea
              rows={3}
              disabled={!canEdit}
              value={preTestTitle}
              onChange={(e) => setPreTestTitle(e.target.value)}
              placeholder="Jelaskan simulasi / studi kasus / metode penilaian pre-test..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Nilai Pre-Test (0 – 100)
            </label>
            <input
              type="number"
              min={0}
              max={100}
              step="0.1"
              disabled={!canEdit}
              value={preTestScore}
              onChange={(e) => setPreTestScore(e.target.value)}
              placeholder="Contoh: 70"
              className="w-full px-3 py-2.5 text-lg font-bold text-[#0B4EA2] rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
            />
            <p className="text-[11px] text-slate-400 mt-1">
              Digunakan otomatis untuk menghitung Learning Gain di Final Review.
            </p>
          </div>
        </div>
      </div>
    </form>
  );
}
