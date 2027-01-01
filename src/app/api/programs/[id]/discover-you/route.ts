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
  const date = String(body.date ?? "");
  const preTestTitle = String(body.preTestTitle ?? "");
  const preTestScore =
    body.preTestScore === "" ||
    body.preTestScore === null ||
    body.preTestScore === undefined
      ? null
      : Number(body.preTestScore);

  const competencies: Array<{
    category: string;
    aspectTitle: string;
    ownedCompetency: string;
    currentCondition: string;
  }> = Array.isArray(body.competencies) ? body.competencies : [];

  const discover = await prisma.discoverYou.upsert({
    where: { programId },
    create: {
      programId,
      date,
      preTestTitle,
      preTestScore,
    },
    update: {
      date,
      preTestTitle,
      preTestScore,
    },
  });

  await prisma.competencyItem.deleteMany({
    where: { discoverYouId: discover.id },
  });

  if (competencies.length > 0) {
    await prisma.competencyItem.createMany({
      data: competencies.map((c, idx) => ({
        discoverYouId: discover.id,
        category: String(c.category || "PENGETAHUAN"),
        aspectTitle: String(c.aspectTitle ?? ""),
        ownedCompetency: String(c.ownedCompetency ?? ""),
        currentCondition: String(c.currentCondition ?? ""),
        sortOrder: idx + 1,
      })),
    });
  }

  const updated = await prisma.discoverYou.findUnique({
    where: { id: discover.id },
    include: { competencies: { orderBy: { sortOrder: "asc" } } },
  });

  return NextResponse.json({ discoverYou: updated });
}
