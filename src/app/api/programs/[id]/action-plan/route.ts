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
  const cycle = Number(body.cycle) === 2 ? 2 : 1;
  const date = String(body.date ?? "");
  const mode =
    body.mode === "COLLABORATIVE" ? "COLLABORATIVE" : "FOUR_STEP";

  const trainings: Array<{
    title: string;
    targetCompetency: string;
    trainingDate: string;
  }> = Array.isArray(body.trainings) ? body.trainings : [];

  const evalItems: Array<{
    activity: string;
    result: string;
  }> = Array.isArray(body.evalItems) ? body.evalItems : [];

  const steps: Array<{
    stepKey: string;
    stepLabel: string;
    planActivity: string;
    planTimeframe: string;
    actualActivity: string;
    actualTimeframe: string;
    feedbackApresiasi: string;
    feedbackEvaluasi: string;
    feedbackMotivasi: string;
  }> = Array.isArray(body.steps) ? body.steps : [];

  const plan = await prisma.actionPlan.upsert({
    where: { programId_cycle: { programId, cycle } },
    create: { programId, cycle, date, mode },
    update: { date, mode },
  });

  await prisma.trainingItem.deleteMany({ where: { actionPlanId: plan.id } });
  await prisma.trainingEvalItem.deleteMany({ where: { actionPlanId: plan.id } });
  await prisma.actionPlanStep.deleteMany({ where: { actionPlanId: plan.id } });

  if (trainings.length > 0) {
    await prisma.trainingItem.createMany({
      data: trainings.map((t, idx) => ({
        actionPlanId: plan.id,
        title: String(t.title ?? ""),
        targetCompetency: String(t.targetCompetency ?? ""),
        trainingDate: String(t.trainingDate ?? ""),
        sortOrder: idx + 1,
      })),
    });
  }

  if (evalItems.length > 0) {
    await prisma.trainingEvalItem.createMany({
      data: evalItems.map((e, idx) => ({
        actionPlanId: plan.id,
        activity: String(e.activity ?? ""),
        result: String(e.result || "TERLAKSANA"),
        sortOrder: idx + 1,
      })),
    });
  }

  if (steps.length > 0) {
    await prisma.actionPlanStep.createMany({
      data: steps.map((s, idx) => ({
        actionPlanId: plan.id,
        stepKey: String(s.stepKey || `STEP_${idx + 1}`),
        stepLabel: String(s.stepLabel || `Tahap ${idx + 1}`),
        planActivity: String(s.planActivity ?? ""),
        planTimeframe: String(s.planTimeframe ?? ""),
        actualActivity: String(s.actualActivity ?? ""),
        actualTimeframe: String(s.actualTimeframe ?? ""),
        feedbackApresiasi: String(s.feedbackApresiasi ?? ""),
        feedbackEvaluasi: String(s.feedbackEvaluasi ?? ""),
        feedbackMotivasi: String(s.feedbackMotivasi ?? ""),
        sortOrder: idx + 1,
      })),
    });
  }

  // Advance stage if needed
  const targetStage = cycle === 2 ? 4 : 2;
  if (program.currentStage < targetStage) {
    await prisma.mentoringProgram.update({
      where: { id: programId },
      data: { currentStage: targetStage },
    });
  }

  const updated = await prisma.actionPlan.findUnique({
    where: { id: plan.id },
    include: {
      trainings: { orderBy: { sortOrder: "asc" } },
      evalItems: { orderBy: { sortOrder: "asc" } },
      steps: { orderBy: { sortOrder: "asc" } },
    },
  });

  return NextResponse.json({ actionPlan: updated });
}
