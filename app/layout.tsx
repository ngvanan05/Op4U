import type { Metadata } from "next";
import "@fontsource-variable/inter";
import "@fontsource-variable/newsreader";
import "@fontsource-variable/newsreader/wght-italic.css";
import type { ReactNode } from "react";
import TopNav from "../components/TopNav";
import "./globals.css";

export const metadata: Metadata = {
  title: "Op4U — Tìm cơ hội cho bạn",
  description: "Kể hoàn cảnh của bạn, Op4U tìm học bổng, việc làm, khởi nghiệp và các cơ hội khác phù hợp — ưu tiên tại Việt Nam.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>
        <TopNav />
        {children}
      </body>
    </html>
  );
}
