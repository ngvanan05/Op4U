export const ORB_COLOR: Record<string, string> = {
  mint: "#a7e5d3",
  peach: "#f4c5a8",
  lavender: "#c8b8e0",
  sky: "#a8c8e8",
  rose: "#e8b8c4",
};

interface GradientOrbProps {
  tone?: keyof typeof ORB_COLOR;
  className?: string;
  /** Mặc định rất mờ (khí quyển nền hero). Truyền blur nhẹ hơn khi cần orb rõ nét hơn, vd làm chỉ báo loading. */
  blurClassName?: string;
}

/**
 * Khí quyển pastel — trang trí thuần túy (DESIGN-elevenlabs.md), không bao
 * giờ chứa nội dung, không dùng làm màu nút/chữ.
 */
export default function GradientOrb({ tone = "mint", className = "", blurClassName = "blur-3xl" }: GradientOrbProps) {
  const color = ORB_COLOR[tone];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full opacity-60 ${blurClassName} ${className}`}
      style={{
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      }}
    />
  );
}
