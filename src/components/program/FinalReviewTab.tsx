"use client";

import { useState } from "react";
import {
  Save,
  Send,
  Lock,
  Star,
  CheckCircle2,
  AlertTriangle,
  EyeOff,
} from "lucide-react";
import type {
  FinalReviewDTO,
  MenteeSurveyDTO,
  ProgramPermissions,
} from "./types";
import {
  avgNonZero,
  computePostTestAnalysis,
  getSuccessScale,
} from "@/lib/scoring";

const MENTOR_REFLECTIONS = [
  { key: "r1Overview", label: "1. Gambaran umum pengalaman Anda dengan program mentoring" },
  { key: "r2HelpMentee", label: "2. Apakah program ini membantu mentee mengembangkan keterampilan untuk peran lebih besar?" },
  { key: "r3MostUseful", label: "3. Bagian mana yang paling bermanfaat dan bagian mana yang kurang bermanfaat?" },
  { key: "r4Recommend", label: "4. Apakah Anda akan merekomendasikan pengalaman menjadi mentor kepada rekan kerja?" },
  { key: "r5MentorAgain", label: "5. Apakah Anda tertarik untuk kembali menjadi mentor?" },
  { key: "r6Additional", label: "6. Komentar tambahan Anda:" },
] as const;

export default function FinalReviewTab({
  programId,
  preTestScore,
  finalReview,
  menteeSurvey,
  permissions,
  onReload,
}: {
  programId: string;
  preTestScore: number | null;
  finalReview: FinalReviewDTO | null;
  menteeSurvey: MenteeSurveyDTO | null;
  permissions: ProgramPermissions;
  onReload: () => Promise<void>;
}) {
  const canEditMentor = permissions.canEditMentorFields;
  const canEditSurvey = permissions.isMentee || permissions.isAdmin;

  // Built-in Mentee Survey state
  const [survey, setSurvey] = useState({
    experienceScore: menteeSurvey?.experienceScore ?? 5,
    programSatisfactionScore: menteeSurvey?.programSatisfactionScore ?? 5,
    experienceNote: menteeSurvey?.experienceNote ?? "",
    programTestimonial: menteeSurvey?.programTestimonial ?? "",
  });
  const [savingSurvey, setSavingSurvey] = useState(false);
  const [surveyMsg, setSurveyMsg] = useState("");

  // Mentor Final Review state
  const [date, setDate] = useState(
    finalReview?.date || new Date().toISOString().slice(0, 10)
  );
  const [form, setForm] = useState({
    r1Overview: finalReview?.r1Overview || "",
    r2HelpMentee: finalReview?.r2HelpMentee || "",
    r3MostUseful: finalReview?.r3MostUseful || "",
    r4Recommend: finalReview?.r4Recommend || "",
    r5MentorAgain: finalReview?.r5MentorAgain || "",
    r6Additional: finalReview?.r6Additional || "",
    postTestScore:
      finalReview?.postTestScore !== null &&
      finalReview?.postTestScore !== undefined
        ? String(finalReview.postTestScore)
        : "",
    remedialScore:
      finalReview?.remedialScore !== null &&
      finalReview?.remedialScore !== undefined
        ? String(finalReview.remedialScore)
        : "",
    finalAttendance:
      finalReview?.finalAttendance !== null &&
      finalReview?.finalAttendance !== undefined
        ? String(finalReview.finalAttendance)
        : "",
    finalDiscipline:
      finalReview?.finalDiscipline !== null &&
      finalReview?.finalDiscipline !== undefined
        ? String(finalReview.finalDiscipline)
        : "",
    finalBehavior:
      finalReview?.finalBehavior !== null &&
      finalReview?.finalBehavior !== undefined
        ? String(finalReview.finalBehavior)
        : "",
    behaviorSummary: finalReview?.behaviorSummary || "",
    overallConclusion: finalReview?.overallConclusion || "",
  });
  const [savingFinal, setSavingFinal] = useState(false);
  const [finalMsg, setFinalMsg] = useState("");

  const postNum = form.postTestScore === "" ? null : Number(form.postTestScore);
  const remNum = form.remedialScore === "" ? null : Number(form.remedialScore);
  const postAnalysis = computePostTestAnalysis(preTestScore, postNum, remNum);

  const behaviorAvg = avgNonZero([
    form.finalAttendance ? Number(form.finalAttendance) : null,
    form.finalDiscipline ? Number(form.finalDiscipline) : null,
    form.finalBehavior ? Number(form.finalBehavior) : null,
  ]);
  const behaviorScale = getSuccessScale(behaviorAvg);

  const surveyAvg = menteeSurvey
    ? Number(
        (
          (menteeSurvey.experienceScore +
            menteeSurvey.programSatisfactionScore) /
          2
        ).toFixed(2)
      )
    : null;
  const surveyScale = getSuccessScale(surveyAvg);

  async function handleSaveSurvey(e: React.FormEvent) {
    e.preventDefault();
    setSavingSurvey(true);
    setSurveyMsg("");
    try {
      const res = await fetch(`/api/programs/${programId}/survey`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(survey),
      });
      if (res.ok) {
        setSurveyMsg("Terima kasih! Survei Kepuasan Mentee berhasil dikirim.");
        await onReload();
      }
    } finally {
      setSavingSurvey(false);
    }
  }

  async function handleSaveFinal(status: "DRAFT" | "SUBMITTED") {
    setSavingFinal(true);
    setFinalMsg("");
    try {
      const res = await fetch(`/api/programs/${programId}/final-review`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          date,
          status,
          ...form,
        }),
      });
      if (res.ok) {
        setFinalMsg(
          status === "SUBMITTED"
            ? "Final Review berhasil disubmit & program ditandai Selesai."
            : "Draft Final Review tersimpan."
        );
        await onReload();
      }
    } finally {
      setSavingFinal(false);
    }
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-lg font-bold text-slate-900">
              5. Final Review & Survei Kepuasan Mentee
            </h2>
            {finalReview && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                  finalReview.status === "SUBMITTED"
                    ? "bg-emerald-100 text-emerald-800"
                    : "bg-amber-100 text-amber-800"
                }`}
              >
                {finalReview.status === "SUBMITTED" ? "Submitted" : "Draft"}
              </span>
            )}
          </div>
          <p className="text-xs text-slate-500">
            Pengukuran keberhasilan akhir: Survei Kepuasan Mentee (built-in),
            Analisis Pre vs Post-Test (standar ≥ 80), dan Perubahan Perilaku.
          </p>
        </div>

        {canEditMentor && (
          <div className="flex flex-wrap items-center gap-2">
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white"
            />
            <button
              type="button"
              disabled={savingFinal}
              onClick={() => handleSaveFinal("DRAFT")}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              Simpan Draft
            </button>
            <button
              type="button"
              disabled={savingFinal}
              onClick={() => handleSaveFinal("SUBMITTED")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 text-[#F5C400]" />
              Submit Final Review
            </button>
          </div>
        )}
      </div>

      {finalMsg && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4" />
          {finalMsg}
        </div>
      )}

      {/* 1. Survei Kepuasan Mentee (Built-in — replaces Google Form!) */}
      <div className="bg-white rounded-xl border-2 border-[#F5C400]/60 p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Star className="w-5 h-5 text-[#c99f00] fill-[#F5C400]" />
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                1. Survei Kepuasan Mentee (Terintegrasi)
              </h3>
              <p className="text-[11px] text-slate-500">
                Diisi langsung oleh Mentee (skala 1–5). Target kepuasan program
                &gt; 3.51.
              </p>
            </div>
          </div>

          {surveyAvg !== null && (
            <div className={`px-3 py-1.5 rounded-lg border ${surveyScale.bgClass}`}>
              <p className={`text-xs font-bold ${surveyScale.colorClass}`}>
                Skor Survei: {surveyAvg} / 5.0 ({surveyScale.shortLabel})
              </p>
            </div>
          )}
        </div>

        {surveyMsg && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
            {surveyMsg}
          </div>
        )}

        {canEditSurvey ? (
          <form onSubmit={handleSaveSurvey} className="space-y-3">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Persepsi terhadap Pengalaman Mentoring (1.0 – 5.0)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  required
                  value={survey.experienceScore}
                  onChange={(e) =>
                    setSurvey({
                      ...survey,
                      experienceScore: Number(e.target.value),
                    })
                  }
                  className="w-24 px-3 py-1.5 text-sm font-bold text-[#0B4EA2] rounded-lg border border-slate-300 bg-white"
                />
                <textarea
                  rows={2}
                  value={survey.experienceNote}
                  onChange={(e) =>
                    setSurvey({ ...survey, experienceNote: e.target.value })
                  }
                  placeholder="Catatan pengalaman mentoring Anda..."
                  className="mt-2 w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>

              <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
                <label className="block text-xs font-bold text-slate-700 mb-1">
                  Kepuasan terhadap Program Mentoring (1.0 – 5.0)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  required
                  value={survey.programSatisfactionScore}
                  onChange={(e) =>
                    setSurvey({
                      ...survey,
                      programSatisfactionScore: Number(e.target.value),
                    })
                  }
                  className="w-24 px-3 py-1.5 text-sm font-bold text-[#0B4EA2] rounded-lg border border-slate-300 bg-white"
                />
                <textarea
                  rows={2}
                  value={survey.programTestimonial}
                  onChange={(e) =>
                    setSurvey({ ...survey, programTestimonial: e.target.value })
                  }
                  placeholder="Testimoni / saran untuk keberlanjutan program..."
                  className="mt-2 w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                />
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={savingSurvey}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#F5C400] hover:bg-[#e0b200] text-[#073775] text-xs font-bold cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {savingSurvey
                  ? "Mengirim..."
                  : menteeSurvey
                  ? "Perbarui Survei Kepuasan"
                  : "Kirim Survei Kepuasan"}
              </button>
            </div>
          </form>
        ) : menteeSurvey ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-700">
                Persepsi Pengalaman Mentoring:{" "}
                <span className="text-[#0B4EA2]">
                  {menteeSurvey.experienceScore} / 5.0
                </span>
              </p>
              <p className="text-slate-600 mt-1">
                {menteeSurvey.experienceNote || "-"}
              </p>
            </div>
            <div className="p-3.5 rounded-lg bg-slate-50 border border-slate-200">
              <p className="font-bold text-slate-700">
                Kepuasan terhadap Program:{" "}
                <span className="text-[#0B4EA2]">
                  {menteeSurvey.programSatisfactionScore} / 5.0
                </span>
              </p>
              <p className="text-slate-600 mt-1">
                {menteeSurvey.programTestimonial || "-"}
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-slate-500 italic">
            Mentee belum mengisi Survei Kepuasan.
          </p>
        )}
      </div>

      {/* If Mentee and Final Review is not yet submitted */}
      {!canEditMentor && !finalReview ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center space-y-2">
          <EyeOff className="w-8 h-8 text-slate-300 mx-auto" />
          <h3 className="text-sm font-bold text-slate-700">
            Evaluasi Final Review Belum Disubmit oleh Mentor
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Nilai Post-Test, Learning Gain, status kelulusan, dan kesimpulan
            akhir akan tampil di sini setelah Mentor menyelesaikannya.
          </p>
        </div>
      ) : (
        <>
          {/* 2. Refleksi Akhir Mentor (Internal only) */}
          {permissions.canSeeInternal && (
            <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-bold text-[#0B4EA2]">
                  2. Refleksi Akhir Mentor
                </h3>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-600">
                  <Lock className="w-3 h-3" /> Internal Mentor & Admin/HR
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {MENTOR_REFLECTIONS.map((q) => (
                  <div key={q.key}>
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      {q.label}
                    </label>
                    <textarea
                      rows={2}
                      disabled={!canEditMentor}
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

          {/* 3. Analisis Pre & Post-Test + Remedial */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <h3 className="text-sm font-bold text-[#0B4EA2]">
              3. Analisis Pre-Test & Post-Test (Standar Kelulusan ≥ 80)
            </h3>

            <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500">
                  Nilai Pre-Test
                </p>
                <p className="text-2xl font-bold text-slate-800 mt-1">
                  {preTestScore ?? "-"}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <label className="block text-[11px] font-semibold text-slate-500">
                  Nilai Post-Test
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  disabled={!canEditMentor}
                  value={form.postTestScore}
                  onChange={(e) =>
                    setForm({ ...form, postTestScore: e.target.value })
                  }
                  placeholder="0-100"
                  className="mt-1 w-full px-2 py-1 text-lg font-bold text-[#0B4EA2] rounded border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>

              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                <label className="block text-[11px] font-semibold text-amber-800">
                  Nilai Remedial (1x)
                </label>
                <input
                  type="number"
                  min={0}
                  max={100}
                  step="0.1"
                  disabled={!canEditMentor || (postNum !== null && postNum >= 80)}
                  value={form.remedialScore}
                  onChange={(e) =>
                    setForm({ ...form, remedialScore: e.target.value })
                  }
                  placeholder={postNum !== null && postNum >= 80 ? "Tidak perlu" : "Opsional"}
                  className="mt-1 w-full px-2 py-1 text-lg font-bold text-amber-800 rounded border border-amber-300 bg-white disabled:bg-slate-100 disabled:text-slate-400"
                />
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-200">
                <p className="text-[11px] font-semibold text-slate-500">
                  Learning Gain
                </p>
                <p className="text-2xl font-bold text-slate-900 mt-1">
                  {postAnalysis.learningGain !== null
                    ? `${(postAnalysis.learningGain * 100).toFixed(1)}%`
                    : "-"}
                </p>
                <p className="text-[11px] text-slate-500">{postAnalysis.trend}</p>
              </div>

              <div
                className={`p-3 rounded-xl border ${
                  postAnalysis.passed
                    ? "bg-emerald-50 border-emerald-200"
                    : postAnalysis.needsRemedial
                    ? "bg-amber-50 border-amber-200"
                    : "bg-slate-50 border-slate-200"
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-500">
                  Status Kelulusan
                </p>
                <p
                  className={`text-base font-bold mt-1.5 flex items-center gap-1.5 ${
                    postAnalysis.passed
                      ? "text-emerald-700"
                      : postAnalysis.needsRemedial
                      ? "text-amber-700"
                      : "text-slate-700"
                  }`}
                >
                  {postAnalysis.passed ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : postAnalysis.needsRemedial ? (
                    <AlertTriangle className="w-4 h-4" />
                  ) : null}
                  {postAnalysis.statusLabel}
                </p>
              </div>
            </div>
          </div>

          {/* 4. Perubahan Perilaku Akhir & Kesimpulan */}
          <div className="bg-white rounded-xl border border-slate-200 p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h3 className="text-sm font-bold text-[#0B4EA2]">
                4. Rekap Perubahan Perilaku & Kesimpulan Akhir
              </h3>
              <div className={`px-3 py-1.5 rounded-lg border ${behaviorScale.bgClass}`}>
                <p className={`text-xs font-bold ${behaviorScale.colorClass}`}>
                  Hasil Akhir Perilaku:{" "}
                  {behaviorAvg > 0
                    ? `${behaviorAvg.toFixed(2)} — ${behaviorScale.label}`
                    : "Belum Dinilai"}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skor Kehadiran (1 – 5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  disabled={!canEditMentor}
                  value={form.finalAttendance}
                  onChange={(e) =>
                    setForm({ ...form, finalAttendance: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-bold rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skor Kedisiplinan (1 – 5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  disabled={!canEditMentor}
                  value={form.finalDiscipline}
                  onChange={(e) =>
                    setForm({ ...form, finalDiscipline: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-bold rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Skor Perubahan Perilaku (1 – 5)
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  step="0.1"
                  disabled={!canEditMentor}
                  value={form.finalBehavior}
                  onChange={(e) =>
                    setForm({ ...form, finalBehavior: e.target.value })
                  }
                  className="w-full px-3 py-2 text-sm font-bold rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Deskripsi Keberhasilan Perilaku Mentee
              </label>
              <textarea
                rows={2}
                disabled={!canEditMentor}
                value={form.behaviorSummary}
                onChange={(e) =>
                  setForm({ ...form, behaviorSummary: e.target.value })
                }
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Kesimpulan Keseluruhan Program Mentoring
              </label>
              <textarea
                rows={3}
                disabled={!canEditMentor}
                value={form.overallConclusion}
                onChange={(e) =>
                  setForm({ ...form, overallConclusion: e.target.value })
                }
                placeholder="Kesimpulan akhir efektivitas mentoring, kelulusan post-test, kepuasan mentee, dan rekomendasi kelanjutan..."
                className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white disabled:bg-slate-100"
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
