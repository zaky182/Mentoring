import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const program = await prisma.mentoringProgram.findUnique({
    where: { id },
    include: {
      mentor: {
        select: {
          id: true,
          nrp: true,
          email: true,
          name: true,
          jabatan: true,
          penempatan: true,
        },
      },
      mentee: {
        select: {
          id: true,
          nrp: true,
          email: true,
          name: true,
          jabatan: true,
          penempatan: true,
        },
      },
      logs: {
        orderBy: [{ date: "desc" }, { createdAt: "desc" }],
      },
      discoverYou: {
        include: {
          competencies: { orderBy: { sortOrder: "asc" } },
        },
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

  if (!program) {
    return NextResponse.json(
      { error: "Program mentoring tidak ditemukan." },
      { status: 404 }
    );
  }

  const isMentor = program.mentorId === user.id;
  const isMentee = program.menteeId === user.id;
  const isAdmin = user.isAdmin;

  if (!isAdmin && !isMentor && !isMentee) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const canSeeInternal = isAdmin || isMentor;

  // Sanitize MidPoint & FinalReview for Mentee-only viewers
  let midPoint = program.midPoint;
  if (midPoint && !canSeeInternal) {
    if (midPoint.status !== "SUBMITTED") {
      midPoint = null;
    } else {
      midPoint = {
        ...midPoint,
        q1Overall: "",
        q2Resources: "",
        q3Relationship: "",
        q4Collaboration: "",
        q5LogHelpful: "",
        q6Additional: "",
      };
    }
  }

  let finalReview = program.finalReview;
  if (finalReview && !canSeeInternal) {
    if (finalReview.status !== "SUBMITTED") {
      finalReview = null;
    } else {
      finalReview = {
        ...finalReview,
        r1Overview: "",
        r2HelpMentee: "",
        r3MostUseful: "",
        r4Recommend: "",
        r5MentorAgain: "",
        r6Additional: "",
      };
    }
  }

  return NextResponse.json({
    program: {
      ...program,
      midPoint,
      finalReview,
    },
    permissions: {
      isAdmin,
      isMentor,
      isMentee,
      canEditMentorFields: isAdmin || isMentor,
      canSeeInternal,
    },
  });
}

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.mentoringProgram.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!user.isAdmin && existing.mentorId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const data: Record<string, unknown> = {};
  if (body.title !== undefined) data.title = String(body.title).trim();
  if (body.period !== undefined) data.period = String(body.period).trim();
  if (body.status !== undefined) data.status = String(body.status);
  if (body.currentStage !== undefined)
    data.currentStage = Math.max(1, Math.min(5, Number(body.currentStage)));

  const updated = await prisma.mentoringProgram.update({
    where: { id },
    data,
  });

  return NextResponse.json({ program: updated });
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const existing = await prisma.mentoringProgram.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  if (!user.isAdmin && existing.mentorId !== user.id) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  await prisma.mentoringProgram.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
