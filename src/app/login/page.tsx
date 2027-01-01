"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, User, ArrowRight, Sparkles } from "lucide-react";

const DEMO_ACCOUNTS = [
  { label: "Admin / HRD", nrp: "ADMIN01", pass: "admin123", desc: "Pantau semua mentor & kelola karyawan" },
  { label: "Mentor (Zaky Mubarak)", nrp: "0112637", pass: "mentor123", desc: "Plant Section Head — 3 Mentee" },
  { label: "Mentee (Rochmat S.)", nrp: "0220103", pass: "mentee123", desc: "Selesai + Final Review & Survei" },
  { label: "Mentee (Tedi Julianto)", nrp: "0220101", pass: "mentee123", desc: "Tahap Mid-Point Aktif" },
];

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Login gagal.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Tidak dapat terhubung ke server.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-50">
      {/* Brand Left Panel */}
      <div className="lg:w-1/2 bg-gradient-to-br from-[#073775] via-[#0B4EA2] to-[#083B7D] text-white p-8 lg:p-14 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-[#F5C400]/15 blur-2xl pointer-events-none" />
        <div className="absolute -left-24 -bottom-24 w-80 h-80 rounded-full bg-blue-400/10 blur-2xl pointer-events-none" />

        <div className="relative z-10">
          <div className="inline-flex items-center bg-white rounded-xl px-4 py-2.5 shadow-md border-b-4 border-[#F5C400]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-riung.jpg"
              alt="RIUNG Mining Contractor"
              className="h-10 object-contain"
            />
          </div>
          <h1 className="mt-8 text-3xl lg:text-4xl font-bold tracking-tight leading-tight">
            Platform Monitoring Proses Mentoring
          </h1>
          <p className="mt-4 text-blue-100 text-sm lg:text-base max-w-md leading-relaxed">
            Pantau perkembangan kompetensi mentee dari tahap{" "}
            <strong className="text-[#F5C400]">Discover You</strong>,{" "}
            <strong className="text-[#F5C400]">Action Plan</strong>,{" "}
            <strong className="text-[#F5C400]">Mid-Point</strong>, hingga{" "}
            <strong className="text-[#F5C400]">Final Review</strong> dan Survei
            Kepuasan dalam satu sistem terpadu.
          </p>
        </div>

        <div className="relative z-10 mt-10 grid grid-cols-3 gap-3 text-center">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <p className="text-xl font-bold text-[#F5C400]">6 Tahap</p>
            <p className="text-[11px] text-blue-100 mt-0.5">Alur Terstruktur</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <p className="text-xl font-bold text-[#F5C400]">3 Peran</p>
            <p className="text-[11px] text-blue-100 mt-0.5">HR, Mentor, Mentee</p>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-3 border border-white/10">
            <p className="text-xl font-bold text-[#F5C400]">PDF & XLSX</p>
            <p className="text-[11px] text-blue-100 mt-0.5">Laporan Siap Cetak</p>
          </div>
        </div>
      </div>

      {/* Login Form Right Panel */}
      <div className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md space-y-6">
          <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-7 sm:p-8">
            <h2 className="text-2xl font-bold text-slate-900">Masuk ke Akun</h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan <strong>NRP</strong> atau <strong>Email</strong> karyawan
              Anda.
            </p>

            {error && (
              <div className="mt-4 p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-700 text-sm">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  NRP atau Email
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Contoh: 0112637 atau ADMIN01"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2] focus:border-[#0B4EA2]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-slate-600 mb-1.5">
                  Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Masukkan password"
                    required
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm focus:outline-none focus:ring-2 focus:ring-[#0B4EA2] focus:border-[#0B4EA2]"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white font-semibold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-60 cursor-pointer"
              >
                {loading ? "Memproses..." : "Masuk"}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          {/* Quick Demo Account Selector */}
          <div className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#0B4EA2] mb-3">
              <Sparkles className="w-3.5 h-3.5 text-[#F5C400]" />
              Akun Demo Cepat (Data Seed Google Sheet)
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {DEMO_ACCOUNTS.map((acc) => (
                <button
                  key={acc.nrp}
                  type="button"
                  onClick={() => {
                    setIdentifier(acc.nrp);
                    setPassword(acc.pass);
                  }}
                  className="text-left p-2.5 rounded-lg border border-slate-200 hover:border-[#0B4EA2] hover:bg-[#eaf2fc]/50 transition-colors cursor-pointer"
                >
                  <p className="text-xs font-bold text-slate-800">{acc.label}</p>
                  <p className="text-[11px] text-[#0B4EA2] font-mono">
                    {acc.nrp} / {acc.pass}
                  </p>
                  <p className="text-[10px] text-slate-500 mt-0.5 line-clamp-1">
                    {acc.desc}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
