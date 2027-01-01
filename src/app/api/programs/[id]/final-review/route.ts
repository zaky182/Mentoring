import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PUT(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id: programId } = await context.params;
  const program = await prisma.mentoringProgram.findUnique({
    where: { id: programId },
  });
  if (!program) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!user.isAdmin && program.mentorId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const status = body.status === "SUBMITTED" ? "SUBMITTED" : "DRAFT";

  const parseOptNum = (v: unknown) =>
    v === "" || v === null || v === undefined ? null : Number(v);

  const payload = {
    date: String(body.date ?? ""),
    status,
    r1Overview: String(body.r1Overview ?? ""),
    r2HelpMentee: String(body.r2HelpMentee ?? ""),
    r3MostUseful: String(body.r3MostUseful ?? ""),
    r4Recommend: String(body.r4Recommend ?? ""),
    r5MentorAgain: String(body.r5MentorAgain ?? ""),
    r6Additional: String(body.r6Additional ?? ""),
    postTestScore: parseOptNum(body.postTestScore),
    remedialScore: parseOptNum(body.remedialScore),
    finalAttendance: parseOptNum(body.finalAttendance),
    finalDiscipline: parseOptNum(body.finalDiscipline),
    finalBehavior: parseOptNum(body.finalBehavior),
    behaviorSummary: String(body.behaviorSummary ?? ""),
    overallConclusion: String(body.overallConclusion ?? ""),
  };

  const finalReview = await prisma.finalReview.upsert({
    where: { programId },
    create: { programId, ...payload },
    update: payload,
  });

  await prisma.mentoringProgram.update({
    where: { id: programId },
    data: {
      currentStage: 5,
      ...(status === "SUBMITTED" ? { status: "COMPLETED" } : {}),
    },
  });

  return NextResponse.json({ finalReview });
}
