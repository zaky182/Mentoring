"use client";

import { useState } from "react";
import {
  Plus,
  Upload,
  Paperclip,
  Trash2,
  CheckCircle2,
  Clock,
  CircleDashed,
  Calendar,
  MapPin,
  Save,
} from "lucide-react";
import type { LogItem, ProgramPermissions } from "./types";

export default function LogTab({
  programId,
  logs,
  permissions,
  onReload,
}: {
  programId: string;
  logs: LogItem[];
  permissions: ProgramPermissions;
  onReload: () => Promise<void>;
}) {
  const [showAdd, setShowAdd] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [form, setForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: "10:00 - 11:00",
    location: "Ruang Plant",
    topic: "",
    actionPlan: "",
    resolution: "",
    actionStatus: "ON_PROGRESS",
    evidenceUrl: "",
    evidenceName: "",
  });

  // Inline edit for Mentee or Mentor updating resolution/status/evidence
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<{
    resolution: string;
    actionStatus: string;
    evidenceUrl: string;
    evidenceName: string;
  }>({
    resolution: "",
    actionStatus: "ON_PROGRESS",
    evidenceUrl: "",
    evidenceName: "",
  });

  async function uploadEvidence(file: File): Promise<{ url: string; name: string } | null> {
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/uploads", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Gagal mengunggah evidence.");
        return null;
      }
      return { url: data.url, name: data.name };
    } finally {
      setUploading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch(`/api/programs/${programId}/logs`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      if (res.ok) {
        setShowAdd(false);
        setForm({
          date: new Date().toISOString().slice(0, 10),
          time: "10:00 - 11:00",
          location: "Ruang Plant",
          topic: "",
          actionPlan: "",
          resolution: "",
          actionStatus: "ON_PROGRESS",
          evidenceUrl: "",
          evidenceName: "",
        });
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleUpdateProgress(logId: string) {
    setSaving(true);
    try {
      const res = await fetch(`/api/programs/${programId}/logs`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          logId,
          resolution: editDraft.resolution,
          actionStatus: editDraft.actionStatus,
          evidenceUrl: editDraft.evidenceUrl || null,
          evidenceName: editDraft.evidenceName || null,
        }),
      });
      if (res.ok) {
        setEditingId(null);
        await onReload();
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(logId: string) {
    if (!confirm("Hapus catatan sesi mentoring ini?")) return;
    await fetch(`/api/programs/${programId}/logs?logId=${logId}`, {
      method: "DELETE",
    });
    await onReload();
  }

  function statusBadge(status: string) {
    if (status === "DONE") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800">
          <CheckCircle2 className="w-3 h-3" /> Selesai
        </span>
      );
    }
    if (status === "PENDING") {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-slate-100 text-slate-600">
          <CircleDashed className="w-3 h-3" /> Belum Dimulai
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FEF9DB] text-[#8a6d00]">
        <Clock className="w-3 h-3" /> Berjalan
      </span>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-bold text-slate-900">
            0. Mentoring Log & Evidence
          </h2>
          <p className="text-xs text-slate-500">
            Dokumentasi setiap sesi mentoring, tindak lanjut rencana aksi, dan
            bukti foto/file. Mentee dapat memperbarui progres dan mengunggah
            evidence langsung.
          </p>
        </div>

        <button
          onClick={() => setShowAdd(!showAdd)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer self-start"
        >
          <Plus className="w-4 h-4 text-[#F5C400]" />
          Tambah Catatan Sesi
        </button>
      </div>

      {showAdd && (
        <form
          onSubmit={handleCreate}
          className="bg-[#eaf2fc]/50 border border-[#0B4EA2]/25 rounded-xl p-5 space-y-4"
        >
          <h3 className="text-sm font-bold text-[#0B4EA2]">
            Catat Sesi Mentoring Baru
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Tanggal *
              </label>
              <input
                type="date"
                required
                value={form.date}
                onChange={(e) => setForm({ ...form, date: e.target.value })}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Jam
              </label>
              <input
                type="text"
                value={form.time}
                onChange={(e) => setForm({ ...form, time: e.target.value })}
                placeholder="10:00 - 11:30 WIB"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Lokasi (Offline / Online)
              </label>
              <input
                type="text"
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Selasar Ruang Plant / MS Teams"
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Topik Mentoring *
            </label>
            <textarea
              required
              rows={2}
              value={form.topic}
              onChange={(e) => setForm({ ...form, topic: e.target.value })}
              placeholder="Topik atau fokus pembahasan utama pada sesi ini..."
              className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Rencana Aksi
              </label>
              <textarea
                rows={2}
                value={form.actionPlan}
                onChange={(e) =>
                  setForm({ ...form, actionPlan: e.target.value })
                }
                placeholder="Rencana tindakan yang disepakati..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Bagaimana Penyelesaiannya / Progres
              </label>
              <textarea
                rows={2}
                value={form.resolution}
                onChange={(e) =>
                  setForm({ ...form, resolution: e.target.value })
                }
                placeholder="Catatan hasil atau kendala yang muncul..."
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 bg-white"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-3">
              <select
                value={form.actionStatus}
                onChange={(e) =>
                  setForm({ ...form, actionStatus: e.target.value })
                }
                className="px-3 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
              >
                <option value="PENDING">Status: Belum Dimulai</option>
                <option value="ON_PROGRESS">Status: Berjalan</option>
                <option value="DONE">Status: Selesai</option>
              </select>

              <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-xs font-semibold text-slate-700 cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#0B4EA2]" />
                {uploading
                  ? "Mengunggah..."
                  : form.evidenceName
                  ? form.evidenceName
                  : "Upload Foto / PDF Evidence"}
                <input
                  type="file"
                  accept="image/*,.pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const f = e.target.files?.[0];
                    if (!f) return;
                    const up = await uploadEvidence(f);
                    if (up) {
                      setForm((prev) => ({
                        ...prev,
                        evidenceUrl: up.url,
                        evidenceName: up.name,
                      }));
                    }
                  }}
                />
              </label>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowAdd(false)}
                className="px-3.5 py-2 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                disabled={saving || uploading}
                className="px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                {saving ? "Menyimpan..." : "Simpan Log"}
              </button>
            </div>
          </div>
        </form>
      )}

      {logs.length === 0 ? (
        <div className="bg-white rounded-xl border border-slate-200 p-10 text-center text-sm text-slate-500">
          Belum ada catatan sesi mentoring.
        </div>
      ) : (
        <div className="space-y-3">
          {logs.map((log) => {
            const isEditing = editingId === log.id;
            const resolvedUrl = log.evidenceUrl
              ? log.evidenceUrl.startsWith("/uploads/")
                ? `/api${log.evidenceUrl}`
                : log.evidenceUrl
              : null;
            const isImg =
              resolvedUrl &&
              /\.(jpg|jpeg|png|webp|gif)$/i.test(resolvedUrl);

            return (
              <div
                key={log.id}
                className="bg-white rounded-xl border border-slate-200 p-5 shadow-xs space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1 font-semibold text-[#0B4EA2]">
                      <Calendar className="w-3.5 h-3.5" />
                      {log.date} {log.time && `· ${log.time}`}
                    </span>
                    {log.location && (
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {log.location}
                      </span>
                    )}
                    {statusBadge(log.actionStatus)}
                  </div>

                  <div className="flex items-center gap-1.5">
                    {!isEditing && (
                      <button
                        onClick={() => {
                          setEditingId(log.id);
                          setEditDraft({
                            resolution: log.resolution,
                            actionStatus: log.actionStatus,
                            evidenceUrl: log.evidenceUrl || "",
                            evidenceName: log.evidenceName || "",
                          });
                        }}
                        className="px-2.5 py-1 rounded-md border border-slate-200 hover:border-[#0B4EA2] text-xs font-semibold text-slate-700 hover:text-[#0B4EA2] cursor-pointer"
                      >
                        Update Progres / Evidence
                      </button>
                    )}
                    {permissions.canEditMentorFields && (
                      <button
                        onClick={() => handleDelete(log.id)}
                        className="p-1.5 rounded-md hover:bg-rose-50 text-slate-400 hover:text-rose-600 cursor-pointer"
                        title="Hapus log"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-400">
                    Topik Mentoring
                  </p>
                  <p className="text-sm font-semibold text-slate-900 whitespace-pre-line mt-0.5">
                    {log.topic}
                  </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <p className="text-[11px] font-bold uppercase text-slate-500">
                      Rencana Aksi
                    </p>
                    <p className="text-xs text-slate-700 whitespace-pre-line mt-1">
                      {log.actionPlan || "-"}
                    </p>
                  </div>
                  <div className="bg-slate-50 rounded-lg p-3 border border-slate-100">
                    <p className="text-[11px] font-bold uppercase text-slate-500">
                      Bagaimana Penyelesaiannya
                    </p>
                    <p className="text-xs text-slate-700 whitespace-pre-line mt-1">
                      {log.resolution || "-"}
                    </p>
                  </div>
                </div>

                {resolvedUrl && !isEditing && (
                  <div className="pt-1 flex items-center gap-3">
                    {isImg && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={resolvedUrl}
                        alt={log.evidenceName || "Evidence"}
                        className="h-16 w-24 object-cover rounded-lg border border-slate-200"
                      />
                    )}
                    <a
                      href={resolvedUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0B4EA2] hover:underline"
                    >
                      <Paperclip className="w-3.5 h-3.5" />
                      {log.evidenceName || "Lihat Evidence"}
                    </a>
                  </div>
                )}

                {isEditing && (
                  <div className="mt-3 p-4 rounded-lg bg-[#FEF9DB]/60 border border-[#F5C400]/50 space-y-3">
                    <p className="text-xs font-bold text-slate-800">
                      Perbarui Penyelesaian & Evidence
                    </p>
                    <textarea
                      rows={2}
                      value={editDraft.resolution}
                      onChange={(e) =>
                        setEditDraft({ ...editDraft, resolution: e.target.value })
                      }
                      placeholder="Tuliskan progres penyelesaian rencana aksi..."
                      className="w-full px-3 py-2 text-xs rounded-lg border border-slate-300 bg-white"
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <select
                          value={editDraft.actionStatus}
                          onChange={(e) =>
                            setEditDraft({
                              ...editDraft,
                              actionStatus: e.target.value,
                            })
                          }
                          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg border border-slate-300 bg-white"
                        >
                          <option value="PENDING">Belum Dimulai</option>
                          <option value="ON_PROGRESS">Berjalan</option>
                          <option value="DONE">Selesai</option>
                        </select>
                        <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold text-slate-700 cursor-pointer">
                          <Upload className="w-3.5 h-3.5 text-[#0B4EA2]" />
                          {uploading
                            ? "Mengunggah..."
                            : editDraft.evidenceName || "Upload Evidence"}
                          <input
                            type="file"
                            accept="image/*,.pdf"
                            className="hidden"
                            onChange={async (e) => {
                              const f = e.target.files?.[0];
                              if (!f) return;
                              const up = await uploadEvidence(f);
                              if (up) {
                                setEditDraft((prev) => ({
                                  ...prev,
                                  evidenceUrl: up.url,
                                  evidenceName: up.name,
                                }));
                              }
                            }}
                          />
                        </label>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-semibold cursor-pointer"
                        >
                          Batal
                        </button>
                        <button
                          type="button"
                          disabled={saving || uploading}
                          onClick={() => handleUpdateProgress(log.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#0B4EA2] text-white text-xs font-semibold cursor-pointer"
                        >
                          <Save className="w-3.5 h-3.5" />
                          Simpan
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
