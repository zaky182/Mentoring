import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";
import { FOUR_STEP_DEFAULTS } from "@/lib/scoring";

export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const where = user.isAdmin
    ? {}
    : {
        OR: [{ mentorId: user.id }, { menteeId: user.id }],
      };

  const programs = await prisma.mentoringProgram.findMany({
    where,
    orderBy: [{ updatedAt: "desc" }],
    include: {
      mentor: {
        select: { id: true, nrp: true, name: true, jabatan: true, penempatan: true },
      },
      mentee: {
        select: { id: true, nrp: true, name: true, jabatan: true, penempatan: true },
      },
      discoverYou: {
        select: { preTestScore: true, date: true },
      },
      midPoint: {
        select: {
          status: true,
          att1: true,
          att2: true,
          att3: true,
          disc1: true,
          disc2: true,
          disc3: true,
          beh1: true,
          beh2: true,
          beh3: true,
        },
      },
      finalReview: {
        select: {
          status: true,
          postTestScore: true,
          remedialScore: true,
          finalAttendance: true,
          finalDiscipline: true,
          finalBehavior: true,
        },
      },
      menteeSurvey: {
        select: {
          experienceScore: true,
          programSatisfactionScore: true,
        },
      },
      _count: {
        select: { logs: true, actionPlans: true },
      },
    },
  });

  // Hide draft MidPoint / FinalReview numbers from Mentee-only viewer
  const sanitized = programs.map((p) => {
    const isMentorOrAdmin = user.isAdmin || p.mentorId === user.id;
    return {
      ...p,
      midPoint:
        p.midPoint && (isMentorOrAdmin || p.midPoint.status === "SUBMITTED")
          ? p.midPoint
          : null,
      finalReview:
        p.finalReview &&
        (isMentorOrAdmin || p.finalReview.status === "SUBMITTED")
          ? p.finalReview
          : null,
    };
  });

  return NextResponse.json({ programs: sanitized });
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const title = String(body.title ?? "").trim();
    const period = String(body.period ?? "2025 - 2026").trim();
    const menteeId = String(body.menteeId ?? "").trim();
    const mentorId = user.isAdmin
      ? String(body.mentorId ?? user.id).trim()
      : user.id;

    if (!title || !menteeId || !mentorId) {
      return NextResponse.json(
        { error: "Judul program, Mentor, dan Mentee wajib dipilih." },
        { status: 400 }
      );
    }

    if (mentorId === menteeId) {
      return NextResponse.json(
        { error: "Mentor dan Mentee tidak boleh orang yang sama." },
        { status: 400 }
      );
    }

    const program = await prisma.mentoringProgram.create({
      data: {
        title,
        period,
        mentorId,
        menteeId,
        currentStage: 1,
        status: "ACTIVE",
        discoverYou: {
          create: {
            date: new Date().toISOString().slice(0, 10),
          },
        },
        actionPlans: {
          create: [
            {
              cycle: 1,
              date: new Date().toISOString().slice(0, 10),
              mode: "FOUR_STEP",
              steps: {
                create: FOUR_STEP_DEFAULTS.map((s, idx) => ({
                  stepKey: s.stepKey,
                  stepLabel: s.stepLabel,
                  sortOrder: idx + 1,
                })),
              },
            },
          ],
        },
      },
      include: {
        mentor: { select: { id: true, nrp: true, name: true } },
        mentee: { select: { id: true, nrp: true, name: true } },
      },
    });

    return NextResponse.json({ program }, { status: 201 });
  } catch (err) {
    console.error("Create program error:", err);
    return NextResponse.json(
      { error: "Gagal membuat program mentoring." },
      { status: 500 }
    );
  }
}
