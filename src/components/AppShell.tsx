"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  Users,
  FileSpreadsheet,
  LogOut,
  ShieldCheck,
  Menu,
  X,
} from "lucide-react";
import { useState } from "react";

export interface CurrentUserDTO {
  id: string;
  nrp: string;
  email: string | null;
  name: string;
  jabatan: string;
  penempatan: string;
  role: string;
  isAdmin: boolean;
}

function getRoleBadgeLabel(role: string, isAdmin: boolean) {
  if (isAdmin || role === "ADMIN") return "Admin / HR";
  if (role === "MENTOR") return "Mentor";
  if (role === "BOTH") return "Mentor & Mentee";
  return "Mentee";
}

export default function AppShell({
  user,
  children,
}: {
  user: CurrentUserDTO;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  const navItems = [
    {
      href: "/",
      label: "Dashboard & Program",
      icon: LayoutDashboard,
      active: pathname === "/" || pathname.startsWith("/programs"),
    },
    ...(user.isAdmin
      ? [
          {
            href: "/users",
            label: "Kelola Karyawan",
            icon: Users,
            active: pathname.startsWith("/users"),
          },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen flex bg-slate-50">
      {/* Desktop Sidebar (locked to viewport height) */}
      <aside className="hidden lg:flex lg:flex-col lg:w-64 lg:sticky lg:top-0 lg:h-screen bg-[#073775] text-white shrink-0 border-r border-blue-950 no-print">
        <div className="p-5 bg-white border-b-4 border-[#F5C400] shrink-0">
          <Link href="/" className="flex flex-col items-center gap-1.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-riung.jpg"
              alt="RIUNG Mining Contractor"
              className="h-12 object-contain"
            />
            <span className="text-[11px] font-bold tracking-widest uppercase text-[#0B4EA2]">
              Mentoring Monitor
            </span>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                  item.active
                    ? "bg-[#0B4EA2] text-white border-l-4 border-[#F5C400] shadow-sm"
                    : "text-blue-100 hover:bg-white/10 hover:text-white"
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                {item.label}
              </Link>
            );
          })}

          <a
            href="/api/export/excel"
            className="flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium text-blue-100 hover:bg-white/10 hover:text-white transition-colors"
          >
            <FileSpreadsheet className="w-4 h-4 shrink-0 text-[#F5C400]" />
            Export Rekap Excel
          </a>
        </nav>

        <div className="p-4 border-t border-white/10 bg-[#062b5c]">
          <div className="flex items-start gap-2.5 mb-3">
            <div className="w-9 h-9 rounded-full bg-[#F5C400] text-[#073775] font-bold flex items-center justify-center text-sm shrink-0">
              {user.name
                .split(" ")
                .map((w) => w[0])
                .join("")
                .slice(0, 2)
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">
                {user.name}
              </p>
              <p className="text-xs text-blue-200 truncate">
                NRP {user.nrp}
              </p>
              {user.isAdmin || user.role === "ADMIN" ? (
                <span className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#F5C400] text-[#073775]">
                  <ShieldCheck className="w-3 h-3" />
                  Admin / HR
                </span>
              ) : (
                <span className="inline-flex items-center mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-white/15 text-[#F5C400]">
                  {getRoleBadgeLabel(user.role, user.isAdmin)}
                </span>
              )}
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-semibold bg-white/10 hover:bg-rose-600/80 text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            Keluar
          </button>
        </div>
      </aside>

      {/* Mobile Header + Drawer */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="lg:hidden bg-white border-b border-slate-200 px-4 py-3 flex items-center justify-between sticky top-0 z-30 no-print">
          <Link href="/" className="flex items-center gap-2.5">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src="/logo-riung.jpg"
              alt="RIUNG"
              className="h-8 object-contain"
            />
            <span className="text-xs font-bold uppercase tracking-wider text-[#0B4EA2]">
              Mentoring
            </span>
          </Link>
          <button
            onClick={() => setMobileOpen(!mobileOpen)}
            className="p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </header>

        {mobileOpen && (
          <div className="lg:hidden bg-[#073775] text-white p-4 space-y-2 no-print">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium ${
                    item.active ? "bg-[#0B4EA2] text-white" : "text-blue-100"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </Link>
              );
            })}
            <a
              href="/api/export/excel"
              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm font-medium text-blue-100"
            >
              <FileSpreadsheet className="w-4 h-4 text-[#F5C400]" />
              Export Rekap Excel
            </a>
            <div className="pt-2 border-t border-white/10 flex items-center justify-between">
              <div className="text-xs">
                <p className="font-semibold">{user.name}</p>
                <p className="text-blue-200">NRP {user.nrp}</p>
              </div>
              <button
                onClick={handleLogout}
                className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold"
              >
                Keluar
              </button>
            </div>
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
