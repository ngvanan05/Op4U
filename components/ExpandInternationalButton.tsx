import LoadingDots from "./LoadingDots";

interface ExpandInternationalButtonProps {
  onExpand: () => void;
  loading: boolean;
  disabled?: boolean;
}

/** Nút mở rộng Tầng 2 (FR-005, SC-006) — tự vô hiệu hóa trong lúc tải để tránh gọi trùng lặp. */
export default function ExpandInternationalButton({
  onExpand,
  loading,
  disabled,
}: ExpandInternationalButtonProps) {
  return (
    <button
      type="button"
      onClick={onExpand}
      disabled={loading || disabled}
      className="flex h-10 items-center gap-xs self-center rounded-pill border border-hairline-strong bg-transparent px-lg font-sans text-button text-ink transition-all duration-200 hover:bg-surface-strong active:scale-[0.98] disabled:opacity-60"
    >
      {loading ? (
        <>
          Đang tìm cơ hội quốc tế
          <LoadingDots dotClassName="h-1 w-1" />
        </>
      ) : (
        "Xem thêm cơ hội quốc tế"
      )}
    </button>
  );
}
