import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Basit CRM | Next.js & Neon PostgreSQL",
  description:
    "Next.js, Neon DB (PostgreSQL), Vercel ve GitHub Actions CI/CD ile geliştirilmiş basit müşteri ilişkileri yönetimi uygulaması.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
