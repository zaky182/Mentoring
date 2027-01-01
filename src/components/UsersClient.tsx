"use client";

import { useEffect, useState, useCallback } from "react";
import {
  UserPlus,
  Upload,
  Download,
  Trash2,
  Edit3,
  ShieldCheck,
  X,
  CheckCircle2,
} from "lucide-react";

interface UserRow {
  id: string;
  nrp: string;
  email: string | null;
  name: string;
  jabatan: string;
  penempatan: string;
  role: string;
  isAdmin: boolean;
  _count: {
    mentorPrograms: number;
    menteePrograms: number;
  };
}

const ROLE_OPTIONS = [
  { value: "MENTOR", label: "Mentor", badge: "bg-[#eaf2fc] text-[#0B4EA2] border-blue-200" },
  { value: "MENTEE", label: "Mentee", badge: "bg-emerald-50 text-emerald-800 border-emerald-200" },
  { value: "BOTH", label: "Mentor & Mentee", badge: "bg-indigo-50 text-indigo-800 border-indigo-200" },
  { value: "ADMIN", label: "Admin / HR", badge: "bg-[#FEF9DB] text-[#8a6d00] border-[#F5C400]/60" },
];

function getRoleMeta(role: string, isAdmin: boolean) {
  const key = isAdmin ? "ADMIN" : role || "MENTEE";
  return ROLE_OPTIONS.find((r) => r.value === key) || ROLE_OPTIONS[1];
}

export default function UsersClient({
  currentUserId,
}: {
  currentUserId: string;
}) {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  // Modal state
  const [editing, setEditing] = useState<UserRow | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({
    nrp: "",
    name: "",
    email: "",
    jabatan: "",
    penempatan: "",
    password: "",
    role: "MENTEE",
  });

  const loadUsers = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/users");
      if (res.ok) {
        const d = await res.json();
        setUsers(d.users || []);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadUsers();
  }, [loadUsers]);

  useEffect(() => {
    if (!showModal) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowModal(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal]);

  function openCreate() {
    setEditing(null);
    setForm({
      nrp: "",
      name: "",
      email: "",
      jabatan: "",
      penempatan: "Plant REBH",
      password: "",
      role: "MENTEE",
    });
    setError("");
    setShowModal(true);
  }

  function openEdit(u: UserRow) {
    setEditing(u);
    setForm({
      nrp: u.nrp,
      name: u.name,
      email: u.email || "",
      jabatan: u.jabatan,
      penempatan: u.penempatan,
      password: "",
      role: u.isAdmin ? "ADMIN" : u.role || "MENTEE",
    });
    setError("");
    setShowModal(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const url = editing ? `/api/users/${editing.id}` : "/api/users";
    const method = editing ? "PATCH" : "POST";
    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) {
      setError(data.error || "Gagal menyimpan karyawan.");
      return;
    }
    setShowModal(false);
    setNotice(
      editing ? "Data karyawan berhasil diperbarui." : "Karyawan baru berhasil ditambahkan."
    );
    await loadUsers();
  }

  async function handleDelete(u: UserRow) {
    if (!confirm(`Hapus akun ${u.name} (${u.nrp})? Semua program terkait juga akan terhapus.`)) {
      return;
    }
    const res = await fetch(`/api/users/${u.id}`, { method: "DELETE" });
    if (res.ok) {
      setNotice(`Akun ${u.name} dihapus.`);
      await loadUsers();
    }
  }

  async function handleImport(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setNotice("");
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/users/import", { method: "POST", body: fd });
    const data = await res.json();
    e.target.value = "";
    if (!res.ok) {
      setError(data.error || "Import gagal.");
      return;
    }
    setNotice(
      `Import selesai: ${data.created} karyawan baru dibuat, ${data.updated} diperbarui.`
    );
    await loadUsers();
  }

  function downloadTemplateCsv() {
    const csv =
      "NRP,Nama,Email,Jabatan,Penempatan,Password,Role\n0220201,Budi Santoso,budi@riung.co.id,Plant Mechanic,Plant REBH,riung123,mentee\n0112999,Andi Pratama,andi@riung.co.id,Plant Supervisor,Plant REBH,riung123,mentor\n";
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "template_import_karyawan_riung.csv";
    a.click();
    URL.revokeObjectURL(url);
  }

  const filtered = users.filter((u) => {
    const effectiveRole = u.isAdmin ? "ADMIN" : u.role || "MENTEE";
    if (roleFilter !== "ALL" && effectiveRole !== roleFilter) return false;
    if (!search.trim()) return true;
    const q = search.toLowerCase();
    return (
      u.name.toLowerCase().includes(q) ||
      u.nrp.toLowerCase().includes(q) ||
      u.jabatan.toLowerCase().includes(q) ||
      u.penempatan.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            Kelola Karyawan & Akun NRP
          </h1>
          <p className="text-sm text-slate-500 mt-0.5">
            Tambah akun karyawan satu per satu atau bulk import via CSV / Excel
            (`.xlsx`).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={downloadTemplateCsv}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            Template CSV
          </button>

          <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#0B4EA2] bg-[#eaf2fc] hover:bg-blue-100 text-xs font-semibold text-[#0B4EA2] cursor-pointer">
            <Upload className="w-3.5 h-3.5" />
            Bulk Import CSV/XLSX
            <input
              type="file"
              accept=".csv,.xlsx"
              onChange={handleImport}
              className="hidden"
            />
          </label>

          <button
            onClick={openCreate}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer"
          >
            <UserPlus className="w-4 h-4 text-[#F5C400]" />
            Tambah Karyawan
          </button>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 shrink-0" />
          {notice}
        </div>
      )}
      {error && !showModal && (
        <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
          {error}
        </div>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs">
        <div className="p-4 border-b border-slate-100 flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari NRP, nama, jabatan, atau penempatan..."
            className="w-full max-w-sm px-3 py-2 text-sm rounded-lg border border-slate-300 focus:outline-none focus:ring-2 focus:ring-[#0B4EA2]"
          />
          <select
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
            className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-700"
          >
            <option value="ALL">Semua Role</option>
            <option value="MENTOR">Mentor</option>
            <option value="MENTEE">Mentee</option>
            <option value="BOTH">Mentor &amp; Mentee</option>
            <option value="ADMIN">Admin / HR</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-200 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3 font-semibold">NRP</th>
                <th className="px-4 py-3 font-semibold">Nama & Email</th>
                <th className="px-4 py-3 font-semibold">Role</th>
                <th className="px-4 py-3 font-semibold">Jabatan & Penempatan</th>
                <th className="px-4 py-3 font-semibold">Aktivitas Mentoring</th>
                <th className="px-4 py-3 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-slate-400">
                    Memuat daftar karyawan...
                  </td>
                </tr>
              ) : (
                filtered.map((u) => {
                  const roleMeta = getRoleMeta(u.role, u.isAdmin);
                  return (
                  <tr key={u.id} className="hover:bg-slate-50/70">
                    <td className="px-4 py-3 font-mono font-semibold text-[#0B4EA2]">
                      {u.nrp}
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-semibold text-slate-900">
                        {u.name}
                      </span>
                      {u.email && (
                        <p className="text-xs text-slate-400">{u.email}</p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${roleMeta.badge}`}
                      >
                        {u.isAdmin && <ShieldCheck className="w-3 h-3" />}
                        {roleMeta.label}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-700">
                      <p className="text-sm">{u.jabatan || "-"}</p>
                      <p className="text-xs text-slate-400">
                        {u.penempatan || "-"}
                      </p>
                    </td>
                    <td className="px-4 py-3 text-xs text-slate-600">
                      Mentor: <strong>{u._count.mentorPrograms}</strong> · Mentee:{" "}
                      <strong>{u._count.menteePrograms}</strong>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openEdit(u)}
                          className="p-1.5 rounded-lg hover:bg-blue-50 text-slate-600 hover:text-[#0B4EA2] cursor-pointer"
                          title="Edit / Reset Password"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        {u.id !== currentUserId && (
                          <button
                            onClick={() => handleDelete(u)}
                            className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-600 hover:text-rose-600 cursor-pointer"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add/Edit User Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 border border-slate-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-slate-900">
                {editing ? "Edit Data Karyawan" : "Tambah Karyawan Baru"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NRP *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.nrp}
                    onChange={(e) => setForm({ ...form, nrp: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap *
                  </label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Email (Opsional)
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jabatan
                  </label>
                  <input
                    type="text"
                    value={form.jabatan}
                    onChange={(e) =>
                      setForm({ ...form, jabatan: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Penempatan / Site
                  </label>
                  <input
                    type="text"
                    value={form.penempatan}
                    onChange={(e) =>
                      setForm({ ...form, penempatan: e.target.value })
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  {editing
                    ? "Reset Password (kosongkan jika tidak diubah)"
                    : "Password Awal (default: riung123)"}
                </label>
                <input
                  type="password"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                  placeholder={editing ? "Biarkan kosong" : "riung123"}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Role dalam Program Mentoring *
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {ROLE_OPTIONS.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setForm({ ...form, role: opt.value })}
                      className={`px-3 py-2 rounded-lg border text-xs font-bold text-left transition-all cursor-pointer ${
                        form.role === opt.value
                          ? "border-[#0B4EA2] bg-[#eaf2fc] text-[#0B4EA2] ring-2 ring-[#0B4EA2]/20"
                          : "border-slate-200 bg-white text-slate-600 hover:border-slate-300"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-lg border border-slate-300 text-sm font-semibold text-slate-700 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-sm font-semibold cursor-pointer"
                >
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
