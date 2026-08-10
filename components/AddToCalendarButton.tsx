import { buildGoogleCalendarUrl } from "../lib/google-calendar";
import type { Opportunity } from "../lib/types";

interface AddToCalendarButtonProps {
  opportunity: Opportunity;
}

/**
 * Chỉ hiện khi opportunity có deadlineDate (ngày cụ thể xác nhận từ nguồn
 * thật) — không suy đoán, không hiện tràn lan. Mở tab mới tới Google
 * Calendar, không cần đăng nhập/OAuth phía Op4U.
 */
export default function AddToCalendarButton({ opportunity }: AddToCalendarButtonProps) {
  const url = buildGoogleCalendarUrl(opportunity);
  if (!url) return null;

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex w-fit items-center rounded-pill border border-hairline-strong px-sm py-xxs font-sans text-caption-uppercase text-ink transition-colors hover:bg-surface-strong"
    >
      Thêm vào Google Calendar
    </a>
  );
}
