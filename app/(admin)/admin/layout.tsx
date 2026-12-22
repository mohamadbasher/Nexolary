import type { Metadata, Viewport } from "next";
import { Inter, Noto_Sans_Arabic } from "next/font/google";
import "@/ui/admin-base.css";
import "@/ui/admin.css";

const inter = Inter({ subsets: ["latin"], variable: "--nf-en", display: "swap" });
const arabic = Noto_Sans_Arabic({ subsets: ["arabic"], variable: "--nf-ar", display: "swap" });

export const metadata: Metadata = { title: "Nexolary Admin", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#0C1930" };

export default function AdminRoot({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ar" dir="rtl" className={`${inter.variable} ${arabic.variable}`}>
      <body>{children}</body>
    </html>
  );
}
