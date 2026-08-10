export const ORB_COLOR: Record<string, string> = {
  mint: "#a7e5d3",
  peach: "#f4c5a8",
  lavender: "#c8b8e0",
  sky: "#a8c8e8",
  rose: "#e8b8c4",
};

const DRIFT_CLASS = {
  a: "animate-drift-a",
  b: "animate-drift-b",
  c: "animate-drift-c",
} as const;

interface GradientOrbProps {
  tone?: keyof typeof ORB_COLOR;
  className?: string;
  /** Mặc định rất mờ (khí quyển nền hero). Truyền blur nhẹ hơn khi cần orb rõ nét hơn, vd làm chỉ báo loading. */
  blurClassName?: string;
  /**
   * Độ đậm. Mặc định `opacity-50` cho orb nền thân trang (chỉ cần cảm thấy,
   * không cần nhìn thấy). Hero truyền đậm hơn vì đó là điểm nhấn chính.
   */
  opacityClassName?: string;
  /**
   * Quỹ đạo trôi chậm (22-34s/vòng) cho orb làm khí quyển nền. Mỗi biến thể
   * có chu kỳ khác nhau để nhiều orb trên cùng trang không bao giờ đồng bộ.
   * Mặc định `false` — orb dùng làm chỉ báo trạng thái (vd SearchProgress)
   * không nên trôi.
   */
  drift?: keyof typeof DRIFT_CLASS | false;
}

/**
 * Khí quyển pastel — trang trí thuần túy (DESIGN-elevenlabs.md), không bao
 * giờ chứa nội dung, không dùng làm màu nút/chữ.
 */
export default function GradientOrb({
  tone = "mint",
  className = "",
  blurClassName = "blur-3xl",
  opacityClassName = "opacity-50",
  drift = false,
}: GradientOrbProps) {
  const color = ORB_COLOR[tone];
  const driftClass = drift ? DRIFT_CLASS[drift] : "";
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute rounded-full ${opacityClassName} ${blurClassName} ${driftClass} ${className}`}
      style={{
        // Tắt màu ở 78% thay vì 70%: vùng có màu rộng hơn, orb đỡ bị "tan"
        // trước khi kịp thấy. Vẫn còn 22% ngoài cùng trong suốt hoàn toàn nên
        // không bao giờ lộ viền tròn cứng.
        background: `radial-gradient(circle, ${color} 0%, transparent 78%)`,
      }}
    />
  );
}
