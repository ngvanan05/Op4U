"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function TopNav() {
  const pathname = usePathname();
  const isLanding = pathname === "/";

  return (
    <header className="sticky top-0 z-10 flex h-16 items-center justify-between border-b border-hairline bg-canvas px-lg sm:px-xl">
      <Link href="/" className="font-display text-title-md text-ink">
        Op4U
      </Link>

      {isLanding ? (
        <Link
          href="/search"
          className="flex h-10 items-center rounded-pill bg-primary px-lg font-sans text-button text-on-primary transition-colors hover:bg-primary-active"
        >
          Tìm cơ hội
        </Link>
      ) : (
        <Link href="/" className="font-sans text-button text-muted transition-colors hover:text-ink">
          ← Trang chủ
        </Link>
      )}
    </header>
  );
}
