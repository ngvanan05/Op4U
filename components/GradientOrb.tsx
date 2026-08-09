const ORB_COLOR: Record<string, string> = {
  mint: "#a7e5d3",
  peach: "#f4c5a8",
  lavender: "#c8b8e0",
  sky: "#a8c8e8",
  rose: "#e8b8c4",
};

interface GradientOrbProps {
  tone?: keyof typeof ORB_COLOR;
  className?: string;
}

/**
 * Khí quyển pastel — trang trí thuần túy (DESIGN-elevenlabs.md), không bao
 * giờ chứa nội dung, không dùng làm màu nút/chữ.
 */
export default function GradientOrb({ tone = "mint", className = "" }: GradientOrbProps) {
  const color = ORB_COLOR[tone];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full blur-3xl opacity-60 ${className}`}
      style={{
        background: `radial-gradient(circle, ${color} 0%, transparent 70%)`,
      }}
    />
  );
}
