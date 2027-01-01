"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2, Save, CheckCircle2, Layers, Users } from "lucide-react";
import type {
  ActionPlanDTO,
  ActionPlanStepDTO,
  ProgramPermissions,
  TrainingEvalItemDTO,
  TrainingItemDTO,
} from "./types";
import { FOUR_STEP_DEFAULTS } from "@/lib/scoring";

export default function ActionPlanTab({
  programId,
  cycle,
  actionPlan,
  permissions,
  onReload,
}: {
  programId: string;
  cycle: 1 | 2;
  actionPlan: ActionPlanDTO | undefined;
  permissions: ProgramPermissions;
  onReload: () => Promise<void>;
}) {
  const canEdit = permissions.canEditMentorFields;

  const [date, setDate] = useState(
    actionPlan?.date || new Date().toISOString().slice(0, 10)
  );
  const [mode, setMode] = useState<"FOUR_STEP" | "COLLABORATIVE">(
    actionPlan?.mode === "COLLABORATIVE" ? "COLLABORATIVE" : "FOUR_STEP"
  );
  const [trainings, setTrainings] = useState<TrainingItemDTO[]>(
    actionPlan?.trainings || []
  );
  const [evalItems, setEvalItems] = useState<TrainingEvalItemDTO[]>(
    actionPlan?.evalItems || []
  );
  const [steps, setSteps] = useState<ActionPlanStepDTO[]>(
    actionPlan?.steps?.length
      ? actionPlan.steps
      : FOUR_STEP_DEFAULTS.map((d) => ({
          stepKey: d.stepKey,
          stepLabel: d.stepLabel,
          planActivity: "",
          planTimeframe: "",
          actualActivity: "",
          actualTimeframe: "",
          feedbackApresiasi: "",
          feedbackEvaluasi: "",
          feedbackMotivasi: "",
        }))
  );

  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  useEffect(() => {
    setDate(actionPlan?.date || new Date().toISOString().slice(0, 10));
    setMode(
      actionPlan?.mode === "COLLABORATIVE" ? "COLLABORATIVE" : "FOUR_STEP"
    );
    setTrainings(actionPlan?.trainings || []);
    setEvalItems(actionPlan?.evalItems || []);
    setSteps(
      actionPlan?.steps?.length
        ? actionPlan.steps
        : FOUR_STEP_DEFAULTS.map((d) => ({
            stepKey: d.stepKey,
            stepLabel: d.stepLabel,
            planActivity: "",
            planTimeframe: "",
            actualActivity: "",
            actualTimeframe: "",
            feedbackApresiasi: "",
            feedbackEvaluasi: "",
            feedbackMotivasi: "",
          }))
    );
    setSavedMsg("");
  }, [actionPlan, cycle]);

  function switchMode(newMode: "FOUR_STEP" | "COLLABORATIVE") {
    if (!canEdit || newMode === mode) return;
    setMode(newMode);
    if (newMode === "FOUR_STEP") {
      setSteps(
        FOUR_STEP_DEFAULTS.map((d, idx) => ({
          stepKey: d.stepKey,
          stepLabel: d.stepLabel,
          planActivity: steps[idx]?.planActivity || "",
          planTimeframe: steps[idx]?.planTimeframe || "",
          actualActivity: steps[idx]?.actualActivity || "",
          actualTimeframe: steps[idx]?.actualTimeframe || "",
          feedbackApresiasi: steps[idx]?.feedbackApresiasi || "",
          feedbackEvaluasi: steps[idx]?.feedbackEvaluasi || "",
          feedbackMotivasi: steps[idx]?.feedbackMotivasi || "",
        }))
      );
    } else if (steps.length === 0 || steps.every((s) => !s.planActivity)) {
      setSteps([
        {
          stepKey: "COLLAB_1",
          stepLabel: "Sesi 1 — Eksplorasi & Belajar Bersama",
          planActivity: "",
          planTimeframe: "",
          actualActivity: "",
          actualTimeframe: "",
          feedbackApresiasi: "",
          feedbackEvaluasi: "",
          feedbackMotivasi: "",
        },
      ]);
    }
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    setSavedMsg("");
    try {
      const res = await fetch(`/api/programs/${programId}/action-plan`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cycle,
          date,
          mode,
          trainings,
          evalItems,
          steps,
        }),
      });
      if (res.ok) {
        setSavedMsg(`Action Plan ${cycle} berhasil disimpan.`);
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
            {cycle === 1
              ? "2. Action Plan 1"
              : "4. Action Plan 2 (Siklus Lanjutan)"}
          </h2>
          <p className="text-xs text-slate-500">
            Rencana pelatihan, Evaluasi Training Level 3, dan pelaksanaan
            mentoring beserta sesi feedback.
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
              {saving ? "Menyimpan..." : `Simpan Action Plan ${cycle}`}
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

      {/* A. Pengembangan Mentee */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B4EA2]">
            A. Pengembangan Mentee (Pelatihan / Self-Learning)
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() =>
                setTrainings([
                  ...trainings,
                  { title: "", targetCompetency: "", trainingDate: "" },
                ])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#0B4EA2] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Pelatihan
            </button>
          )}
        </div>

        {trainings.length === 0 ? (
          <p className="text-xs text-slate-400">Belum ada daftar pelatihan.</p>
        ) : (
          <div className="space-y-2">
            {trainings.map((t, i) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  disabled={!canEdit}
                  value={t.title}
                  onChange={(e) =>
                    setTrainings(
                      trainings.map((x, idx) =>
                        idx === i ? { ...x, title: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Judul Pelatihan"
                  className="md:col-span-4 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
                <input
                  type="text"
                  disabled={!canEdit}
                  value={t.targetCompetency}
                  onChange={(e) =>
                    setTrainings(
                      trainings.map((x, idx) =>
                        idx === i
                          ? { ...x, targetCompetency: e.target.value }
                          : x
                      )
                    )
                  }
                  placeholder="Target Kompetensi"
                  className="md:col-span-5 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
                <input
                  type="date"
                  disabled={!canEdit}
                  value={t.trainingDate}
                  onChange={(e) =>
                    setTrainings(
                      trainings.map((x, idx) =>
                        idx === i ? { ...x, trainingDate: e.target.value } : x
                      )
                    )
                  }
                  className="md:col-span-2 px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setTrainings(trainings.filter((_, idx) => idx !== i))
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

      {/* B. Evaluasi Training Level 3 */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold text-[#0B4EA2]">
            B. Evaluasi Training Level 3 (Implementasi Rencana Aktivitas)
          </h3>
          {canEdit && (
            <button
              type="button"
              onClick={() =>
                setEvalItems([
                  ...evalItems,
                  { activity: "", result: "TERLAKSANA" },
                ])
              }
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#0B4EA2] text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Tambah Aktivitas
            </button>
          )}
        </div>

        {evalItems.length === 0 ? (
          <p className="text-xs text-slate-400">
            Belum ada item rencana aktivitas.
          </p>
        ) : (
          <div className="space-y-2">
            {evalItems.map((item, i) => (
              <div
                key={i}
                className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
              >
                <input
                  type="text"
                  disabled={!canEdit}
                  value={item.activity}
                  onChange={(e) =>
                    setEvalItems(
                      evalItems.map((x, idx) =>
                        idx === i ? { ...x, activity: e.target.value } : x
                      )
                    )
                  }
                  placeholder="Langkah / rencana aktivitas implementasi..."
                  className="md:col-span-8 px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
                <select
                  disabled={!canEdit}
                  value={item.result}
                  onChange={(e) =>
                    setEvalItems(
                      evalItems.map((x, idx) =>
                        idx === i ? { ...x, result: e.target.value } : x
                      )
                    )
                  }
                  className="md:col-span-3 px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                >
                  <option value="TERLAKSANA">Terlaksana</option>
                  <option value="TIDAK_TERLAKSANA">Tidak Terlaksana</option>
                  <option value="BUTUH_WAKTU">Butuh Tambahan Waktu</option>
                </select>
                {canEdit && (
                  <button
                    type="button"
                    onClick={() =>
                      setEvalItems(evalItems.filter((_, idx) => idx !== i))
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

      {/* C. Action Plan Mentoring (Flexible 4-Step or Collaborative) */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-bold text-[#0B4EA2]">
              C. Action Plan Mentoring & Sesi Feedback
            </h3>
            <p className="text-xs text-slate-500">
              Pilih metode standar 4-Step atau mode Belajar Bersama /
              Kolaboratif sesuai karakter kasus mentoring.
            </p>
          </div>

          <div className="inline-flex rounded-lg border border-slate-200 p-1 bg-slate-50 text-xs font-semibold self-start">
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => switchMode("FOUR_STEP")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                mode === "FOUR_STEP"
                  ? "bg-[#0B4EA2] text-white"
                  : "text-slate-600"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              4-Step (I Do → You Do)
            </button>
            <button
              type="button"
              disabled={!canEdit}
              onClick={() => switchMode("COLLABORATIVE")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md transition-colors cursor-pointer ${
                mode === "COLLABORATIVE"
                  ? "bg-[#0B4EA2] text-white"
                  : "text-slate-600"
              }`}
            >
              <Users className="w-3.5 h-3.5" />
              Belajar Bersama
            </button>
          </div>
        </div>

        <div className="space-y-4">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-xl border border-slate-200 overflow-hidden"
            >
              <div className="bg-[#eaf2fc] px-4 py-2.5 flex items-center justify-between gap-2 border-b border-blue-100">
                {mode === "COLLABORATIVE" && canEdit ? (
                  <input
                    type="text"
                    value={step.stepLabel}
                    onChange={(e) =>
                      setSteps(
                        steps.map((s, i) =>
                          i === idx ? { ...s, stepLabel: e.target.value } : s
                        )
                      )
                    }
                    className="text-sm font-bold text-[#0B4EA2] bg-white px-2.5 py-1 rounded border border-blue-200 flex-1 max-w-md"
                  />
                ) : (
                  <span className="text-sm font-bold text-[#0B4EA2]">
                    {idx + 1}. {step.stepLabel}
                  </span>
                )}

                {mode === "COLLABORATIVE" && canEdit && steps.length > 1 && (
                  <button
                    type="button"
                    onClick={() => setSteps(steps.filter((_, i) => i !== idx))}
                    className="p-1 text-slate-400 hover:text-rose-600 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                )}
              </div>

              <div className="p-4 grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Plan & Actual */}
                <div className="space-y-3">
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Plan — Activity
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={step.planActivity}
                        onChange={(e) =>
                          setSteps(
                            steps.map((s, i) =>
                              i === idx
                                ? { ...s, planActivity: e.target.value }
                                : s
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Plan — Timeframe
                      </label>
                      <input
                        type="date"
                        disabled={!canEdit}
                        value={step.planTimeframe}
                        onChange={(e) =>
                          setSteps(
                            steps.map((s, i) =>
                              i === idx
                                ? { ...s, planTimeframe: e.target.value }
                                : s
                            )
                          )
                        }
                        className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    <div className="sm:col-span-2">
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Actual — Activity
                      </label>
                      <textarea
                        rows={2}
                        disabled={!canEdit}
                        value={step.actualActivity}
                        onChange={(e) =>
                          setSteps(
                            steps.map((s, i) =>
                              i === idx
                                ? { ...s, actualActivity: e.target.value }
                                : s
                            )
                          )
                        }
                        className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] font-bold uppercase text-slate-500 mb-1">
                        Actual — Timeframe
                      </label>
                      <input
                        type="date"
                        disabled={!canEdit}
                        value={step.actualTimeframe}
                        onChange={(e) =>
                          setSteps(
                            steps.map((s, i) =>
                              i === idx
                                ? { ...s, actualTimeframe: e.target.value }
                                : s
                            )
                          )
                        }
                        className="w-full px-2.5 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                      />
                    </div>
                  </div>
                </div>

                {/* Sesi Feedback */}
                <div className="bg-[#FEF9DB]/50 rounded-lg p-3.5 border border-[#F5C400]/40 space-y-2.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#8a6d00]">
                    Sesi Feedback Mentor
                  </p>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      Apresiasi
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={step.feedbackApresiasi}
                      onChange={(e) =>
                        setSteps(
                          steps.map((s, i) =>
                            i === idx
                              ? { ...s, feedbackApresiasi: e.target.value }
                              : s
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      Evaluasi & Koreksi
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={step.feedbackEvaluasi}
                      onChange={(e) =>
                        setSteps(
                          steps.map((s, i) =>
                            i === idx
                              ? { ...s, feedbackEvaluasi: e.target.value }
                              : s
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                      Motivasi
                    </label>
                    <input
                      type="text"
                      disabled={!canEdit}
                      value={step.feedbackMotivasi}
                      onChange={(e) =>
                        setSteps(
                          steps.map((s, i) =>
                            i === idx
                              ? { ...s, feedbackMotivasi: e.target.value }
                              : s
                          )
                        )
                      }
                      className="w-full px-2.5 py-1.5 text-xs rounded-md border border-slate-300 bg-white disabled:bg-slate-100"
                    />
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {mode === "COLLABORATIVE" && canEdit && (
          <button
            type="button"
            onClick={() =>
              setSteps([
                ...steps,
                {
                  stepKey: `COLLAB_${steps.length + 1}`,
                  stepLabel: `Sesi ${steps.length + 1} — Milestone Kolaborasi`,
                  planActivity: "",
                  planTimeframe: "",
                  actualActivity: "",
                  actualTimeframe: "",
                  feedbackApresiasi: "",
                  feedbackEvaluasi: "",
                  feedbackMotivasi: "",
                },
              ])
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-dashed border-[#0B4EA2] text-[#0B4EA2] text-xs font-semibold hover:bg-[#eaf2fc] cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> Tambah Sesi Belajar Bersama
          </button>
        )}
      </div>
    </form>
  );
}
