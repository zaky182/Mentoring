export interface ScaleBadge {
  label: string;
  shortLabel: string;
  colorClass: string;
  bgClass: string;
}

export function getSuccessScale(score: number | null | undefined): ScaleBadge {
  if (score === null || score === undefined || Number.isNaN(score) || score <= 0) {
    return {
      label: "Belum Dinilai",
      shortLabel: "Belum Dinilai",
      colorClass: "text-slate-600",
      bgClass: "bg-slate-100 border-slate-200",
    };
  }
  if (score >= 4.51) {
    return {
      label: "Sangat Baik / Luar Biasa",
      shortLabel: "Sangat Baik",
      colorClass: "text-emerald-800",
      bgClass: "bg-emerald-50 border-emerald-200",
    };
  }
  if (score >= 3.51) {
    return {
      label: "Baik / Memuaskan",
      shortLabel: "Baik",
      colorClass: "text-blue-800",
      bgClass: "bg-blue-50 border-blue-200",
    };
  }
  if (score >= 2.51) {
    return {
      label: "Cukup / Perlu Peningkatan",
      shortLabel: "Cukup",
      colorClass: "text-amber-800",
      bgClass: "bg-amber-50 border-amber-200",
    };
  }
  if (score >= 1.51) {
    return {
      label: "Kurang / Butuh Pendampingan",
      shortLabel: "Kurang",
      colorClass: "text-orange-800",
      bgClass: "bg-orange-50 border-orange-200",
    };
  }
  return {
    label: "Sangat Buruk / Gagal",
    shortLabel: "Sangat Buruk",
    colorClass: "text-rose-800",
    bgClass: "bg-rose-50 border-rose-200",
  };
}

export function avgNonZero(values: Array<number | null | undefined>): number {
  const valid = values.filter((v): v is number => typeof v === "number" && v > 0);
  if (valid.length === 0) return 0;
  return valid.reduce((a, b) => a + b, 0) / valid.length;
}

export function computeMidPointScores(mid: {
  att1: number;
  att2: number;
  att3: number;
  disc1: number;
  disc2: number;
  disc3: number;
  beh1: number;
  beh2: number;
  beh3: number;
}) {
  const attendanceAvg = avgNonZero([mid.att1, mid.att2, mid.att3]);
  const disciplineAvg = avgNonZero([mid.disc1, mid.disc2, mid.disc3]);
  const behaviorAvg = avgNonZero([mid.beh1, mid.beh2, mid.beh3]);
  const overallAvg = avgNonZero([attendanceAvg, disciplineAvg, behaviorAvg]);
  return {
    attendanceAvg: Number(attendanceAvg.toFixed(2)),
    disciplineAvg: Number(disciplineAvg.toFixed(2)),
    behaviorAvg: Number(behaviorAvg.toFixed(2)),
    overallAvg: Number(overallAvg.toFixed(2)),
  };
}

export function computePostTestAnalysis(
  preTest: number | null | undefined,
  postTest: number | null | undefined,
  remedial: number | null | undefined
) {
  const effectivePost =
    typeof remedial === "number" && remedial >= 0
      ? remedial
      : typeof postTest === "number" && postTest >= 0
      ? postTest
      : null;

  if (effectivePost === null) {
    return {
      effectivePost: null,
      learningGain: null,
      trend: "Belum Ada Post-Test",
      passed: false,
      needsRemedial: false,
      statusLabel: "Belum Dinilai",
    };
  }

  let learningGain: number | null = null;
  let trend = "Tidak Ada Pre-Test";
  if (typeof preTest === "number" && preTest > 0) {
    learningGain = Number(((effectivePost - preTest) / preTest).toFixed(4));
    if (effectivePost > preTest) trend = "Naik";
    else if (effectivePost < preTest) trend = "Turun";
    else trend = "Tetap";
  }

  const passed = effectivePost >= 80;
  const needsRemedial =
    !passed && (remedial === null || remedial === undefined);

  const statusLabel = passed
    ? typeof remedial === "number"
      ? "Lulus (Remedial)"
      : "Lulus"
    : needsRemedial
    ? "Perlu Remedial (1x)"
    : "Tidak Lulus";

  return {
    effectivePost,
    learningGain,
    trend,
    passed,
    needsRemedial,
    statusLabel,
  };
}

export const STAGE_LABELS: Record<number, string> = {
  1: "1. Discover You",
  2: "2. Action Plan 1",
  3: "3. Mid-Point",
  4: "4. Action Plan 2",
  5: "5. Final Review",
};

export const FOUR_STEP_DEFAULTS = [
  { stepKey: "I_DO_YOU_SEE", stepLabel: "I Do, You See" },
  { stepKey: "I_DO_YOU_HELP", stepLabel: "I Do, You Help" },
  { stepKey: "YOU_DO_I_HELP", stepLabel: "You Do, I Help" },
  { stepKey: "YOU_DO_I_SEE", stepLabel: "You Do, I See" },
];
