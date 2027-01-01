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

  // Only the Mentee (or Admin for support) can submit the Mentee Satisfaction Survey
  if (!user.isAdmin && program.menteeId !== user.id) {
    return NextResponse.json(
      { error: "Hanya Mentee yang dapat mengisi Survei Kepuasan Mentee." },
      { status: 403 }
    );
  }

  const body = await req.json();
  const experienceScore = Number(body.experienceScore ?? 0);
  const programSatisfactionScore = Number(body.programSatisfactionScore ?? 0);

  if (
    experienceScore < 1 ||
    experienceScore > 5 ||
    programSatisfactionScore < 1 ||
    programSatisfactionScore > 5
  ) {
    return NextResponse.json(
      { error: "Skor survei harus berada pada rentang 1 hingga 5." },
      { status: 400 }
    );
  }

  const survey = await prisma.menteeSurvey.upsert({
    where: { programId },
    create: {
      programId,
      experienceScore,
      programSatisfactionScore,
      experienceNote: String(body.experienceNote ?? ""),
      programTestimonial: String(body.programTestimonial ?? ""),
    },
    update: {
      experienceScore,
      programSatisfactionScore,
      experienceNote: String(body.experienceNote ?? ""),
      programTestimonial: String(body.programTestimonial ?? ""),
    },
  });

  return NextResponse.json({ menteeSurvey: survey });
}
