"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface ScrollRevealProps {
  children: ReactNode;
  /** Độ trễ (ms) — dùng để các thẻ trong cùng grid hiện so le. */
  delay?: number;
  className?: string;
}

/**
 * Hiện nội dung khi cuộn tới — nguồn tạo cảm giác "có lớp lang" cho trang.
 *
 * Chỉ chạy MỘT LẦN: sau khi hiện thì ngừng quan sát, không ẩn lại khi cuộn
 * ngược lên (ẩn-hiện lặp lại gây khó chịu khi đọc).
 */
export default function ScrollReveal({ children, delay = 0, className = "" }: ScrollRevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    // Người dùng bật "giảm chuyển động" → hiện ngay, bỏ qua observer hoàn toàn.
    // BẮT BUỘC kiểm tra ở đây chứ không chỉ dựa vào CSS media query: nếu chỉ
    // tắt transition bằng CSS, phần tử sẽ kẹt vĩnh viễn ở opacity 0 và nội
    // dung biến mất với chính nhóm người dùng cần được ưu tiên.
    const prefersReducedMotion =
      typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      setVisible(true);
      return;
    }

    const node = ref.current;
    // Trình duyệt quá cũ không có IntersectionObserver → hiện luôn, không ẩn nội dung.
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.unobserve(entry.target);
        }
      },
      // Kích hoạt khi phần tử đã vào sâu 80px, tránh hiện quá sớm ở mép màn hình.
      { rootMargin: "0px 0px -80px 0px" }
    );

    observer.observe(node);

    /*
     * Lưới an toàn: hiện nội dung sau 2s bất kể observer có kích hoạt hay
     * không.
     *
     * Nguyên tắc: hiệu ứng đẹp là thứ CÓ THÌ TỐT, còn nội dung hiện ra là
     * thứ BẮT BUỘC. Không được để bất kỳ tình huống bất thường nào (extension
     * trình duyệt can thiệp, tab chạy nền bị tiết chế, công cụ chụp màn hình,
     * lỗi hydration) khiến chữ ẩn vĩnh viễn. Thà mất hiệu ứng còn hơn mất chữ.
     */
    const failsafe = window.setTimeout(() => setVisible(true), 2000);

    return () => {
      observer.disconnect();
      window.clearTimeout(failsafe);
    };
  }, []);

  return (
    <div
      ref={ref}
      className={`transition-all duration-500 ease-out ${
        visible ? "translate-y-0 opacity-100" : "translate-y-3 opacity-0"
      } ${className}`}
      style={{ transitionDelay: visible ? `${delay}ms` : "0ms" }}
    >
      {children}
    </div>
  );
}
