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
  const evalLevel3Json = Array.isArray(body.evalLevel3)
    ? JSON.stringify(body.evalLevel3)
    : String(body.evalLevel3Json ?? "[]");

  const payload = {
    date: String(body.date ?? ""),
    status,
    evalLevel3Json,
    q1Overall: String(body.q1Overall ?? ""),
    q2Resources: String(body.q2Resources ?? ""),
    q3Relationship: String(body.q3Relationship ?? ""),
    q4Collaboration: String(body.q4Collaboration ?? ""),
    q5LogHelpful: String(body.q5LogHelpful ?? ""),
    q6Additional: String(body.q6Additional ?? ""),
    att1: Number(body.att1 ?? 0),
    att2: Number(body.att2 ?? 0),
    att3: Number(body.att3 ?? 0),
    disc1: Number(body.disc1 ?? 0),
    disc2: Number(body.disc2 ?? 0),
    disc3: Number(body.disc3 ?? 0),
    beh1: Number(body.beh1 ?? 0),
    beh2: Number(body.beh2 ?? 0),
    beh3: Number(body.beh3 ?? 0),
    summaryNote: String(body.summaryNote ?? ""),
  };

  const midPoint = await prisma.midPointReview.upsert({
    where: { programId },
    create: { programId, ...payload },
    update: payload,
  });

  if (program.currentStage < 3) {
    await prisma.mentoringProgram.update({
      where: { id: programId },
      data: { currentStage: 3 },
    });
  }

  return NextResponse.json({ midPoint });
}
