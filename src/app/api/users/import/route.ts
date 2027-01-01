import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import ExcelJS from "exceljs";
import { prisma } from "@/lib/prisma";
import { getCurrentUser } from "@/lib/auth";

export async function POST(req: Request) {
  const current = await getCurrentUser();
  if (!current || !current.isAdmin) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    if (!file) {
      return NextResponse.json(
        { error: "File CSV atau Excel wajib diunggah." },
        { status: 400 }
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const fileName = file.name.toLowerCase();

    const rows: Array<{
      nrp: string;
      name: string;
      email: string | null;
      jabatan: string;
      penempatan: string;
      password: string;
      role: string;
      isAdmin: boolean;
    }> = [];

    const parseRole = (val: string) => {
      const v = val.trim().toLowerCase();
      if (v === "admin" || v === "hr") return "ADMIN";
      if (v === "mentor") return "MENTOR";
      if (v === "both" || v === "mentor & mentee" || v === "mentor/mentee") return "BOTH";
      return "MENTEE";
    };

    if (fileName.endsWith(".csv")) {
      const text = buffer.toString("utf-8");
      const lines = text
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean);
      if (lines.length < 2) {
        return NextResponse.json(
          { error: "File CSV kosong atau hanya berisi header." },
          { status: 400 }
        );
      }
      const sep = lines[0].includes(";") ? ";" : ",";
      for (let i = 1; i < lines.length; i++) {
        const cols = lines[i].split(sep).map((c) => c.trim().replace(/^"|"$/g, ""));
        const [nrp, name, email, jabatan, penempatan, password, roleStr] = cols;
        if (!nrp || !name) continue;
        const parsedRole = parseRole(roleStr || "");
        rows.push({
          nrp,
          name,
          email: email ? email.toLowerCase() : null,
          jabatan: jabatan || "",
          penempatan: penempatan || "",
          password: password || "riung123",
          role: parsedRole,
          isAdmin: parsedRole === "ADMIN",
        });
      }
    } else if (fileName.endsWith(".xlsx")) {
      const wb = new ExcelJS.Workbook();
      await wb.xlsx.load(buffer as unknown as ArrayBuffer);
      const ws = wb.worksheets[0];
      if (!ws) {
        return NextResponse.json(
          { error: "Workbook Excel tidak memiliki sheet." },
          { status: 400 }
        );
      }
      ws.eachRow((row, rowNumber) => {
        if (rowNumber === 1) return;
        const nrp = String(row.getCell(1).value ?? "").trim();
        const name = String(row.getCell(2).value ?? "").trim();
        const emailRaw = String(row.getCell(3).value ?? "").trim();
        const jabatan = String(row.getCell(4).value ?? "").trim();
        const penempatan = String(row.getCell(5).value ?? "").trim();
        const password = String(row.getCell(6).value ?? "").trim() || "riung123";
        const parsedRole = parseRole(String(row.getCell(7).value ?? ""));
        if (!nrp || !name) return;
        rows.push({
          nrp,
          name,
          email: emailRaw ? emailRaw.toLowerCase() : null,
          jabatan,
          penempatan,
          password,
          role: parsedRole,
          isAdmin: parsedRole === "ADMIN",
        });
      });
    } else {
      return NextResponse.json(
        { error: "Format file harus .csv atau .xlsx" },
        { status: 400 }
      );
    }

    let created = 0;
    let updated = 0;

    for (const r of rows) {
      const existing = await prisma.user.findUnique({ where: { nrp: r.nrp } });
      if (existing) {
        await prisma.user.update({
          where: { nrp: r.nrp },
          data: {
            name: r.name,
            email: r.email ?? existing.email,
            jabatan: r.jabatan || existing.jabatan,
            penempatan: r.penempatan || existing.penempatan,
            role: r.role,
            isAdmin: r.isAdmin,
          },
        });
        updated++;
      } else {
        const passwordHash = await bcrypt.hash(r.password, 10);
        await prisma.user.create({
          data: {
            nrp: r.nrp,
            name: r.name,
            email: r.email,
            jabatan: r.jabatan,
            penempatan: r.penempatan,
            passwordHash,
            role: r.role,
            isAdmin: r.isAdmin,
          },
        });
        created++;
      }
    }

    return NextResponse.json({
      ok: true,
      total: rows.length,
      created,
      updated,
    });
  } catch (err) {
    console.error("Bulk import error:", err);
    return NextResponse.json(
      { error: "Gagal memproses file import karyawan." },
      { status: 500 }
    );
  }
}
