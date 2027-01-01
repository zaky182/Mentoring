import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function PATCH(
  req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const current = await getCurrentUser();
  if (!current || !current.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  try {
    const body = await req.json();
    const data: Record<string, unknown> = {};
    if (body.name !== undefined) data.name = String(body.name).trim();
    if (body.nrp !== undefined) data.nrp = String(body.nrp).trim();
    if (body.email !== undefined) {
      const e = String(body.email).trim().toLowerCase();
      data.email = e || null;
    }
    if (body.jabatan !== undefined) data.jabatan = String(body.jabatan).trim();
    if (body.penempatan !== undefined)
      data.penempatan = String(body.penempatan).trim();
    if (body.role !== undefined) {
      const allowedRoles = ["ADMIN", "MENTOR", "MENTEE", "BOTH"];
      const r = String(body.role).toUpperCase();
      if (allowedRoles.includes(r)) {
        data.role = r;
        data.isAdmin = r === "ADMIN";
      }
    } else if (body.isAdmin !== undefined) {
      data.isAdmin = Boolean(body.isAdmin);
      if (body.isAdmin) data.role = "ADMIN";
    }
    if (body.password && String(body.password).trim().length >= 4) {
      data.passwordHash = await bcrypt.hash(String(body.password).trim(), 10);
    }

    const updated = await prisma.user.update({
      where: { id },
      data,
      select: {
        id: true,
        nrp: true,
        email: true,
        name: true,
        jabatan: true,
        penempatan: true,
        role: true,
        isAdmin: true,
      },
    });

    return NextResponse.json({ user: updated });
  } catch (err) {
    console.error("Update user error:", err);
    return NextResponse.json(
      { error: "Gagal memperbarui data karyawan." },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const current = await getCurrentUser();
  if (!current || !current.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await context.params;
  if (id === current.id) {
    return NextResponse.json(
      { error: "Tidak dapat menghapus akun sendiri." },
      { status: 400 }
    );
  }

  try {
    await prisma.user.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Delete user error:", err);
    return NextResponse.json(
      { error: "Gagal menghapus karyawan." },
      { status: 500 }
    );
  }
}
