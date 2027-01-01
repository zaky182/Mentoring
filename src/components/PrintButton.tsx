"use client";

import { Printer } from "lucide-react";

export default function PrintButton() {
  return (
    <button
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#0B4EA2] hover:bg-[#073775] text-white text-xs font-semibold cursor-pointer"
    >
      <Printer className="w-4 h-4 text-[#F5C400]" />
      Cetak / Simpan PDF
    </button>
  );
}
