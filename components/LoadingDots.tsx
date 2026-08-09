interface LoadingDotsProps {
  className?: string;
  dotClassName?: string;
}

/** 3 chấm nháy dùng chung cho mọi trạng thái "đang tìm..." trong app — đồng bộ 1 kiểu animation. */
export default function LoadingDots({ className = "", dotClassName = "h-1.5 w-1.5" }: LoadingDotsProps) {
  return (
    <span className={`inline-flex items-center gap-xxs ${className}`} aria-hidden="true">
      <span className={`animate-pulse-dot rounded-full bg-muted [animation-delay:-0.32s] ${dotClassName}`} />
      <span className={`animate-pulse-dot rounded-full bg-muted [animation-delay:-0.16s] ${dotClassName}`} />
      <span className={`animate-pulse-dot rounded-full bg-muted ${dotClassName}`} />
    </span>
  );
}
