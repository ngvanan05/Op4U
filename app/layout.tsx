import type { Metadata } from "next";
import { Inter, Newsreader } from "next/font/google";
import type { ReactNode } from "react";
import TopNav from "../components/TopNav";
import "./globals.css";

// Newsreader thay thế Waldenburg (có bản quyền) — có Light 300 thật và phủ
// đầy đủ dấu tiếng Việt, giữ đúng tinh thần editorial của bộ token gốc.
const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  weight: ["300", "400", "500"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
  adjustFontFallback: false,
});

const inter = Inter({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Op4U — Tìm cơ hội cho bạn",
  description: "Kể hoàn cảnh của bạn, Op4U tìm học bổng, việc làm, khởi nghiệp và các cơ hội khác phù hợp — ưu tiên tại Việt Nam.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi" className={`${newsreader.variable} ${inter.variable}`}>
      <body>
        <TopNav />
        {children}
      </body>
    </html>
  );
}
