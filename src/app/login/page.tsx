"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, Lock, User } from "lucide-react";

const MENTORING_STAGES = [
  { num: "01", title: "Discover You & Pre-Test", desc: "Pemetaan kompetensi awal dan nilai dasar mentee" },
  { num: "02", title: "Action Plan & Feedback", desc: "Rencana pelatihan dan pendampingan terukur" },
  { num: "03", title: "Evaluasi Mid-Point", desc: "Penilaian kehadiran, kedisiplinan, dan perilaku" },
  { num: "04", title: "Action Plan Lanjutan", desc: "Tindak lanjut target yang membutuhkan waktu tambahan" },
  { num: "05", title: "Final Review & Survei", desc: "Analisis Post-Test, kelulusan, dan survei mentee" },
];

export default function LoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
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
        setError(data.error || "Login gagal. Periksa NRP dan password Anda.");
      } else {
        router.push("/");
        router.refresh();
      }
    } catch {
      setError("Tidak dapat terhubung ke server. Coba beberapa saat lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-slate-100">
      {/* Left Brand & Workflow Panel (solid corporate navy, structural gold bar) */}
      <div className="lg:w-[46%] bg-[#073775] text-white flex flex-col justify-between border-b-4 lg:border-b-0 lg:border-r-4 border-[#F5C400]">
        <div className="p-8 lg:p-12 space-y-8">
          <div className="inline-block bg-white rounded-lg px-4 py-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-riung.jpg"
              alt="RIUNG Mining Contractor"
              width={148}
              height={48}
              fetchPriority="high"
              className="h-11 w-auto object-contain"
            />
          </div>

          <div className="space-y-2.5">
            <p className="text-xs font-bold uppercase tracking-widest text-[#F5C400]">
              Plant &amp; HC Development
            </p>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight leading-snug text-white">
              Monitoring Proses Mentoring
            </h1>
            <p className="text-sm text-blue-100/90 max-w-md leading-relaxed">
              Pencatatan log sesi, rencana aksi, evaluasi mid-point, hingga
              kelulusan post-test untuk Mentor, Mentee, dan HR.
            </p>
          </div>

          <ol className="hidden lg:block border-t border-white/15 pt-6 space-y-3.5">
            {MENTORING_STAGES.map((stage) => (
              <li key={stage.num} className="flex items-start gap-3.5">
                <span className="text-xs font-mono font-bold text-[#F5C400] pt-0.5 shrink-0">
                  {stage.num}
                </span>
                <div>
                  <p className="text-sm font-semibold text-white leading-tight">
                    {stage.title}
                  </p>
                  <p className="text-xs text-blue-200/80 mt-0.5">
                    {stage.desc}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="px-8 lg:px-12 py-5 border-t border-white/10 text-xs text-blue-200/80 flex items-center justify-between">
          <span>RIUNG Mining Contractor</span>
          <span>Portal Internal Mentoring</span>
        </div>
      </div>

      {/* Right Login Form Panel */}
      <main className="flex-1 flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md bg-white rounded-xl border border-slate-200 p-7 sm:p-9">
          <div className="border-b border-slate-100 pb-5">
            <h2 className="text-xl font-bold text-slate-900">Masuk ke Portal</h2>
            <p className="text-sm text-slate-500 mt-1">
              Gunakan NRP atau email karyawan yang terdaftar.
            </p>
          </div>

          {error && (
            <div
              role="alert"
              className="mt-5 p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm"
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div>
              <label
                htmlFor="login-identifier"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                NRP atau Email
              </label>
              <div className="relative">
                <User
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
                />
                <input
                  id="login-identifier"
                  type="text"
                  autoComplete="username"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Masukkan NRP karyawan"
                  required
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2] focus-visible:border-[#0B4EA2]"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-semibold text-slate-700 mb-1.5"
              >
                Password
              </label>
              <div className="relative">
                <Lock
                  aria-hidden="true"
                  className="w-4 h-4 text-slate-400 absolute left-3.5 top-3"
                />
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  required
                  className="w-full pl-10 pr-11 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2] focus-visible:border-[#0B4EA2]"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Sembunyikan password" : "Lihat password"}
                  className="absolute right-2.5 top-2 p-1.5 rounded text-slate-500 hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0B4EA2]"
                >
                  {showPassword ? (
                    <EyeOff aria-hidden="true" className="w-4 h-4" />
                  ) : (
                    <Eye aria-hidden="true" className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 px-4 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] active:bg-[#062b5c] text-white font-semibold text-sm transition-colors disabled:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-[#0B4EA2]"
            >
              {loading ? "Memverifikasi..." : "Masuk"}
            </button>
          </form>

          <p className="mt-6 pt-5 border-t border-slate-100 text-xs text-slate-500 leading-relaxed">
            Belum memiliki akun atau perlu reset password? Hubungi Admin / HC
            Development di site Anda.
          </p>
        </div>
      </main>
    </div>
  );
}
