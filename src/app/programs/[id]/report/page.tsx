import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { getCurrentUser } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import {
  avgNonZero,
  computeMidPointScores,
  computePostTestAnalysis,
  getSuccessScale,
} from "@/lib/scoring";
import PrintButton from "@/components/PrintButton";

export default async function ProgramReportPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const user = await getCurrentUser();
  if (!user) redirect("/login");

  const { id } = await params;
  const program = await prisma.mentoringProgram.findUnique({
    where: { id },
    include: {
      mentor: true,
      mentee: true,
      logs: { orderBy: { date: "asc" } },
      discoverYou: {
        include: { competencies: { orderBy: { sortOrder: "asc" } } },
      },
      actionPlans: {
        orderBy: { cycle: "asc" },
        include: {
          trainings: { orderBy: { sortOrder: "asc" } },
          evalItems: { orderBy: { sortOrder: "asc" } },
          steps: { orderBy: { sortOrder: "asc" } },
        },
      },
      midPoint: true,
      finalReview: true,
      menteeSurvey: true,
    },
  });

  if (!program) notFound();

  const isMentorOrAdmin = user.isAdmin || program.mentorId === user.id;
  const isMentee = program.menteeId === user.id;
  if (!isMentorOrAdmin && !isMentee) redirect("/");

  const showMidPoint =
    program.midPoint &&
    (isMentorOrAdmin || program.midPoint.status === "SUBMITTED");
  const showFinal =
    program.finalReview &&
    (isMentorOrAdmin || program.finalReview.status === "SUBMITTED");

  const midScores = showMidPoint && program.midPoint
    ? computeMidPointScores(program.midPoint)
    : null;

  const postAnalysis = computePostTestAnalysis(
    program.discoverYou?.preTestScore,
    showFinal ? program.finalReview?.postTestScore : null,
    showFinal ? program.finalReview?.remedialScore : null
  );

  const finalBehaviorAvg =
    showFinal && program.finalReview
      ? avgNonZero([
          program.finalReview.finalAttendance,
          program.finalReview.finalDiscipline,
          program.finalReview.finalBehavior,
        ])
      : 0;

  const surveyAvg = program.menteeSurvey
    ? Number(
        (
          (program.menteeSurvey.experienceScore +
            program.menteeSurvey.programSatisfactionScore) /
          2
        ).toFixed(2)
      )
    : null;

  return (
    <div className="min-h-screen bg-slate-100 py-6 px-4 print:bg-white print:p-0">
      {/* Action bar (hidden when printing) */}
      <div className="max-w-4xl mx-auto mb-4 flex items-center justify-between no-print">
        <Link
          href={`/programs/${program.id}`}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-[#0B4EA2]"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Workspace
        </Link>
        <PrintButton />
      </div>

      {/* Printable A4 Sheet */}
      <div className="max-w-4xl mx-auto bg-white shadow-md rounded-xl p-8 print:shadow-none print:rounded-none print:p-0 space-y-6 text-slate-900">
        {/* Official RIUNG Header */}
        <div className="flex items-center justify-between border-b-4 border-[#0B4EA2] pb-4">
          <div className="flex items-center gap-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-riung.jpg"
              alt="RIUNG Mining Contractor"
              className="h-14 object-contain"
            />
            <div>
              <h1 className="text-lg font-extrabold text-[#0B4EA2] uppercase tracking-wide">
                Laporan Monitoring Proses Mentoring
              </h1>
              <p className="text-xs text-slate-500">
                RIUNG Mining Contractor · Periode {program.period}
              </p>
            </div>
          </div>
          <div className="text-right text-xs">
            <span className="inline-block px-2.5 py-1 rounded bg-[#FEF9DB] border border-[#F5C400] font-bold text-[#8a6d00]">
              {program.status === "COMPLETED" ? "SELESAI" : "AKTIF"}
            </span>
            <p className="text-[11px] text-slate-400 mt-1">
              Dicetak: {new Date().toLocaleDateString("id-ID")}
            </p>
          </div>
        </div>

        {/* Identity Box */}
        <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-lg border border-slate-200">
          <div className="space-y-1">
            <p className="font-bold text-[#0B4EA2] uppercase text-[10px]">
              Data Mentor
            </p>
            <p>
              <strong>Nama:</strong> {program.mentor.name}
            </p>
            <p>
              <strong>NRP:</strong> {program.mentor.nrp}
            </p>
            <p>
              <strong>Jabatan:</strong> {program.mentor.jabatan || "-"}
            </p>
            <p>
              <strong>Penempatan:</strong> {program.mentor.penempatan || "-"}
            </p>
          </div>
          <div className="space-y-1">
            <p className="font-bold text-[#0B4EA2] uppercase text-[10px]">
              Data Mentee & Program
            </p>
            <p>
              <strong>Nama Mentee:</strong> {program.mentee.name} (
              {program.mentee.nrp})
            </p>
            <p>
              <strong>Jabatan:</strong> {program.mentee.jabatan || "-"}
            </p>
            <p>
              <strong>Fokus Program:</strong> {program.title}
            </p>
          </div>
        </div>

        {/* 1. Discover You */}
        <section className="space-y-2 print-break-inside-avoid">
          <h2 className="text-sm font-bold text-[#0B4EA2] border-b border-slate-200 pb-1">
            1. Discover You — Analisis Kompetensi Awal & Pre-Test
          </h2>
          {program.discoverYou?.competencies.length ? (
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Kategori
                  </th>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Aspek & Kompetensi
                  </th>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Kondisi Saat Ini
                  </th>
                </tr>
              </thead>
              <tbody>
                {program.discoverYou.competencies.map((c) => (
                  <tr key={c.id}>
                    <td className="border border-slate-300 px-2 py-1.5 font-semibold">
                      {c.category}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      <strong>{c.aspectTitle}</strong>
                      <div>{c.ownedCompetency}</div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      {c.currentCondition}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-xs text-slate-500">Belum diisi.</p>
          )}
          <p className="text-xs">
            <strong>Pre-Test:</strong>{" "}
            {program.discoverYou?.preTestTitle || "-"} —{" "}
            <strong>Nilai: {program.discoverYou?.preTestScore ?? "-"}</strong>
          </p>
        </section>

        {/* 2. Mentoring Log */}
        <section className="space-y-2 print-break-inside-avoid">
          <h2 className="text-sm font-bold text-[#0B4EA2] border-b border-slate-200 pb-1">
            2. Ringkasan Mentoring Log ({program.logs.length} Sesi)
          </h2>
          {program.logs.length > 0 ? (
            <table className="w-full text-xs border-collapse border border-slate-300">
              <thead className="bg-slate-100">
                <tr>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Tanggal & Lokasi
                  </th>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Topik
                  </th>
                  <th className="border border-slate-300 px-2 py-1.5 text-left">
                    Rencana Aksi & Penyelesaian
                  </th>
                </tr>
              </thead>
              <tbody>
                {program.logs.map((l) => (
                  <tr key={l.id}>
                    <td className="border border-slate-300 px-2 py-1.5 whitespace-nowrap">
                      {l.date}
                      <div className="text-[10px] text-slate-500">
                        {l.location}
                      </div>
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      {l.topic}
                    </td>
                    <td className="border border-slate-300 px-2 py-1.5">
                      <div>
                        <strong>Aksi:</strong> {l.actionPlan || "-"}
                      </div>
                      <div>
                        <strong>Hasil:</strong> {l.resolution || "-"}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-xs text-slate-500">Belum ada log sesi.</p>
          )}
        </section>

        {/* 3. Mid-Point & Final Results */}
        <section className="space-y-3 print-break-inside-avoid">
          <h2 className="text-sm font-bold text-[#0B4EA2] border-b border-slate-200 pb-1">
            3. Hasil Evaluasi Mid-Point & Final Review
          </h2>

          <div className="grid grid-cols-3 gap-3 text-xs">
            <div className="p-3 border border-slate-300 rounded-lg">
              <p className="text-[10px] uppercase font-bold text-slate-500">
                Pre → Post-Test
              </p>
              <p className="text-base font-bold mt-1">
                {program.discoverYou?.preTestScore ?? "-"} →{" "}
                {postAnalysis.effectivePost ?? "-"}
              </p>
              <p className="text-[11px] text-slate-600">
                Gain:{" "}
                {postAnalysis.learningGain !== null
                  ? `${(postAnalysis.learningGain * 100).toFixed(1)}%`
                  : "-"}{" "}
                · <strong>{postAnalysis.statusLabel}</strong>
              </p>
            </div>

            <div className="p-3 border border-slate-300 rounded-lg">
              <p className="text-[10px] uppercase font-bold text-slate-500">
                Skor Keberhasilan Mentee
              </p>
              <p className="text-base font-bold mt-1">
                {finalBehaviorAvg > 0
                  ? `${finalBehaviorAvg.toFixed(2)} / 5.0`
                  : midScores?.overallAvg
                  ? `${midScores.overallAvg} / 5.0 (Mid-Point)`
                  : "-"}
              </p>
              <p className="text-[11px] text-slate-600">
                {
                  getSuccessScale(
                    finalBehaviorAvg > 0
                      ? finalBehaviorAvg
                      : midScores?.overallAvg ?? 0
                  ).label
                }
              </p>
            </div>

            <div className="p-3 border border-slate-300 rounded-lg">
              <p className="text-[10px] uppercase font-bold text-slate-500">
                Survei Kepuasan Mentee
              </p>
              <p className="text-base font-bold mt-1">
                {surveyAvg !== null ? `${surveyAvg} / 5.0` : "Belum diisi"}
              </p>
              <p className="text-[11px] text-slate-600">
                {surveyAvg !== null ? getSuccessScale(surveyAvg).shortLabel : "-"}
              </p>
            </div>
          </div>

          {showFinal && program.finalReview?.overallConclusion && (
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg text-xs">
              <p className="font-bold text-slate-800 mb-1">
                Kesimpulan Keseluruhan:
              </p>
              <p className="text-slate-700 leading-relaxed">
                {program.finalReview.overallConclusion}
              </p>
            </div>
          )}
        </section>

        {/* Official Signature Block */}
        <section className="pt-8 print-break-inside-avoid">
          <div className="grid grid-cols-3 gap-6 text-center text-xs">
            <div>
              <p className="font-semibold text-slate-600">Mentee,</p>
              <div className="h-20" />
              <p className="font-bold border-t border-slate-400 pt-1">
                {program.mentee.name}
              </p>
              <p className="text-[11px] text-slate-500">
                NRP {program.mentee.nrp}
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-600">Mentor,</p>
              <div className="h-20" />
              <p className="font-bold border-t border-slate-400 pt-1">
                {program.mentor.name}
              </p>
              <p className="text-[11px] text-slate-500">
                NRP {program.mentor.nrp}
              </p>
            </div>

            <div>
              <p className="font-semibold text-slate-600">
                Mengetahui, Atasan / HRD
              </p>
              <div className="h-20" />
              <p className="font-bold border-t border-slate-400 pt-1">
                ( ........................................ )
              </p>
              <p className="text-[11px] text-slate-500">
                HC Development / Dept. Head
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
