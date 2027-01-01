import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RIUNG Mentoring Monitor",
  description:
    "Platform Monitoring Proses Mentoring Karyawan — RIUNG Mining Contractor",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="id">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
