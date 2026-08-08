import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: "Op4U — Tìm cơ hội cho bạn",
  description: "Kể hoàn cảnh của bạn, Op4U tìm học bổng, việc làm, khởi nghiệp và các cơ hội khác phù hợp — ưu tiên tại Việt Nam.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="vi">
      <body>{children}</body>
    </html>
  );
}
