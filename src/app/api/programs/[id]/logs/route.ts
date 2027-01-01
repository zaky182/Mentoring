import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(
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

  const canCreate =
    user.isAdmin || program.mentorId === user.id || program.menteeId === user.id;
  if (!canCreate) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const topic = String(body.topic ?? "").trim();
  const date = String(body.date ?? new Date().toISOString().slice(0, 10)).trim();
  if (!topic) {
    return NextResponse.json(
      { error: "Topik mentoring wajib diisi." },
      { status: 400 }
    );
  }

  const log = await prisma.mentoringLog.create({
    data: {
      programId,
      date,
      time: String(body.time ?? "").trim(),
      location: String(body.location ?? "").trim(),
      topic,
      actionPlan: String(body.actionPlan ?? "").trim(),
      resolution: String(body.resolution ?? "").trim(),
      actionStatus: String(body.actionStatus ?? "ON_PROGRESS"),
      evidenceUrl: body.evidenceUrl ? String(body.evidenceUrl) : null,
      evidenceName: body.evidenceName ? String(body.evidenceName) : null,
      createdById: user.id,
    },
  });

  return NextResponse.json({ log }, { status: 201 });
}

export async function PATCH(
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

  const isMentorOrAdmin = user.isAdmin || program.mentorId === user.id;
  const isMentee = program.menteeId === user.id;
  if (!isMentorOrAdmin && !isMentee) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const logId = String(body.logId ?? "");
  if (!logId) {
    return NextResponse.json({ error: "logId wajib ada." }, { status: 400 });
  }

  const data: Record<string, unknown> = {};
  if (isMentorOrAdmin) {
    if (body.date !== undefined) data.date = String(body.date);
    if (body.time !== undefined) data.time = String(body.time);
    if (body.location !== undefined) data.location = String(body.location);
    if (body.topic !== undefined) data.topic = String(body.topic);
    if (body.actionPlan !== undefined) data.actionPlan = String(body.actionPlan);
  }
  // Both Mentor/Admin and Mentee can update resolution, actionStatus, and evidence
  if (body.resolution !== undefined) data.resolution = String(body.resolution);
  if (body.actionStatus !== undefined)
    data.actionStatus = String(body.actionStatus);
  if (body.evidenceUrl !== undefined)
    data.evidenceUrl = body.evidenceUrl ? String(body.evidenceUrl) : null;
  if (body.evidenceName !== undefined)
    data.evidenceName = body.evidenceName ? String(body.evidenceName) : null;

  const updated = await prisma.mentoringLog.update({
    where: { id: logId, programId },
    data,
  });

  return NextResponse.json({ log: updated });
}

export async function DELETE(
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

  const { searchParams } = new URL(req.url);
  const logId = searchParams.get("logId");
  if (!logId) {
    return NextResponse.json({ error: "logId wajib ada." }, { status: 400 });
  }

  await prisma.mentoringLog.delete({ where: { id: logId, programId } });
  return NextResponse.json({ ok: true });
}
