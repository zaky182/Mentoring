import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function GET() {
  const current = await getCurrentUser();
  if (!current) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const users = await prisma.user.findMany({
    orderBy: [{ isAdmin: "desc" }, { name: "asc" }],
    select: {
      id: true,
      nrp: true,
      email: true,
      name: true,
      jabatan: true,
      penempatan: true,
      role: true,
      isAdmin: true,
      createdAt: true,
      _count: {
        select: {
          mentorPrograms: true,
          menteePrograms: true,
        },
      },
    },
  });

  return NextResponse.json({ users });
}

export async function POST(req: Request) {
  const current = await getCurrentUser();
  if (!current || !current.isAdmin) {
    return NextResponse.json(
      { error: "Hanya Admin/HR yang dapat menambahkan karyawan." },
      { status: 403 }
    );
  }

  try {
    const body = await req.json();
    const nrp = String(body.nrp ?? "").trim();
    const name = String(body.name ?? "").trim();
    const email = body.email ? String(body.email).trim().toLowerCase() : null;
    const jabatan = String(body.jabatan ?? "").trim();
    const penempatan = String(body.penempatan ?? "").trim();
    const password = String(body.password ?? "riung123").trim() || "riung123";
    const allowedRoles = ["ADMIN", "MENTOR", "MENTEE", "BOTH"];
    const rawRole = String(body.role ?? (body.isAdmin ? "ADMIN" : "MENTEE")).toUpperCase();
    const role = allowedRoles.includes(rawRole) ? rawRole : "MENTEE";
    const isAdmin = role === "ADMIN";

    if (!nrp || !name) {
      return NextResponse.json(
        { error: "NRP dan Nama wajib diisi." },
        { status: 400 }
      );
    }

    const exists = await prisma.user.findFirst({
      where: {
        OR: [
          { nrp },
          ...(email ? [{ email }] : []),
        ],
      },
    });
    if (exists) {
      return NextResponse.json(
        { error: "NRP atau Email sudah terdaftar." },
        { status: 409 }
      );
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const created = await prisma.user.create({
      data: {
        nrp,
        email,
        name,
        jabatan,
        penempatan,
        passwordHash,
        role,
        isAdmin,
      },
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

    return NextResponse.json({ user: created }, { status: 201 });
  } catch (err) {
    console.error("Create user error:", err);
    return NextResponse.json(
      { error: "Gagal membuat akun karyawan." },
      { status: 500 }
    );
  }
}
