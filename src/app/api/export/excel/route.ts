import { NextResponse } from "next/server";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import {
  avgNonZero,
  computeMidPointScores,
  computePostTestAnalysis,
  getSuccessScale,
  STAGE_LABELS,
} from "@/lib/scoring";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where = user.isAdmin ? {} : { mentorId: user.id };
  const programs = await prisma.mentoringProgram.findMany({
    where,
    orderBy: [{ createdAt: "desc" }],
    include: {
      mentor: true,
      mentee: true,
      discoverYou: true,
      midPoint: true,
      finalReview: true,
      menteeSurvey: true,
      _count: { select: { logs: true, actionPlans: true } },
    },
  });

  const wb = new ExcelJS.Workbook();
  wb.creator = "RIUNG Mentoring Monitor";
  wb.created = new Date();

  const ws = wb.addWorksheet("Rekap Mentoring HR", {
    views: [{ state: "frozen", ySplit: 3 }],
  });

  // Title banner
  ws.mergeCells("A1:P1");
  const titleCell = ws.getCell("A1");
  titleCell.value = "RIUNG MINING CONTRACTOR — REKAPITULASI MONITORING MENTORING";
  titleCell.font = { name: "Calibri", size: 14, bold: true, color: { argb: "FFFFFFFF" } };
  titleCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FF0B4EA2" },
  };
  titleCell.alignment = { vertical: "middle", horizontal: "left", indent: 1 };
  ws.getRow(1).height = 30;

  ws.mergeCells("A2:P2");
  const subCell = ws.getCell("A2");
  subCell.value = `Diekspor oleh: ${user.name} (${user.nrp}) — Tanggal: ${new Date().toLocaleDateString("id-ID")}`;
  subCell.font = { name: "Calibri", size: 10, italic: true, color: { argb: "FF334155" } };
  subCell.fill = {
    type: "pattern",
    pattern: "solid",
    fgColor: { argb: "FFFEF9DB" },
  };
  ws.getRow(2).height = 20;

  const headers = [
    "No",
    "NRP Mentee",
    "Nama Mentee",
    "Jabatan Mentee",
    "Penempatan",
    "Nama Mentor (NRP)",
    "Judul Program",
    "Periode",
    "Tahap Saat Ini",
    "Jml Log",
    "Pre-Test",
    "Post-Test / Remedial",
    "Learning Gain",
    "Status Kelulusan",
    "Skor Mid-Point / Akhir",
    "Kepuasan Mentee",
  ];

  const headerRow = ws.getRow(3);
  headerRow.values = headers;
  headerRow.height = 24;
  headerRow.eachCell((cell) => {
    cell.font = { bold: true, color: { argb: "FFFFFFFF" }, size: 10 };
    cell.fill = {
      type: "pattern",
      pattern: "solid",
      fgColor: { argb: "FF073775" },
    };
    cell.alignment = { vertical: "middle", horizontal: "center", wrapText: true };
    cell.border = {
      top: { style: "thin" },
      bottom: { style: "thin" },
      left: { style: "thin" },
      right: { style: "thin" },
    };
  });

  programs.forEach((p, idx) => {
    const pre = p.discoverYou?.preTestScore ?? null;
    const post = p.finalReview?.postTestScore ?? null;
    const rem = p.finalReview?.remedialScore ?? null;
    const postAnalysis = computePostTestAnalysis(pre, post, rem);

    const midScores = p.midPoint ? computeMidPointScores(p.midPoint) : null;
    const finalBehaviorAvg = p.finalReview
      ? avgNonZero([
          p.finalReview.finalAttendance,
          p.finalReview.finalDiscipline,
          p.finalReview.finalBehavior,
        ])
      : 0;
    const displayScore =
      finalBehaviorAvg > 0
        ? Number(finalBehaviorAvg.toFixed(2))
        : midScores?.overallAvg ?? 0;

    const surveyAvg = p.menteeSurvey
      ? Number(
          (
            (p.menteeSurvey.experienceScore +
              p.menteeSurvey.programSatisfactionScore) /
            2
          ).toFixed(2)
        )
      : null;

    const row = ws.addRow([
      idx + 1,
      p.mentee.nrp,
      p.mentee.name,
      p.mentee.jabatan || "-",
      p.mentee.penempatan || "-",
      `${p.mentor.name} (${p.mentor.nrp})`,
      p.title,
      p.period,
      STAGE_LABELS[p.currentStage] || `Stage ${p.currentStage}`,
      p._count.logs,
      pre ?? "-",
      postAnalysis.effectivePost ?? "-",
      postAnalysis.learningGain !== null
        ? `${(postAnalysis.learningGain * 100).toFixed(1)}%`
        : "-",
      postAnalysis.statusLabel,
      displayScore > 0
        ? `${displayScore} (${getSuccessScale(displayScore).shortLabel})`
        : "-",
      surveyAvg !== null ? `${surveyAvg} / 5.0` : "Belum diisi",
    ]);

    row.eachCell((cell) => {
      cell.alignment = { vertical: "middle", wrapText: true };
      cell.border = {
        top: { style: "thin", color: { argb: "FFE2E8F0" } },
        bottom: { style: "thin", color: { argb: "FFE2E8F0" } },
        left: { style: "thin", color: { argb: "FFE2E8F0" } },
        right: { style: "thin", color: { argb: "FFE2E8F0" } },
      };
    });
  });

  const widths = [5, 14, 22, 22, 16, 24, 34, 14, 18, 9, 10, 14, 14, 18, 22, 16];
  widths.forEach((w, i) => {
    ws.getColumn(i + 1).width = w;
  });

  const buffer = await wb.xlsx.writeBuffer();
  return new NextResponse(Buffer.from(buffer), {
    status: 200,
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="RIUNG_Rekap_Mentoring_${new Date()
        .toISOString()
        .slice(0, 10)}.xlsx"`,
    },
  });
}
