import type { Opportunity } from "./types";

function toCalendarDateFormat(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

/** Ngày kế tiếp theo UTC, dùng làm mốc kết thúc cho sự kiện cả ngày (Google Calendar coi "dates" là khoảng nửa mở). */
function nextDayCalendarFormat(isoDate: string): string {
  const [year, month, day] = isoDate.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day + 1));
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}${m}${d}`;
}

/**
 * Build link "Thêm vào Google Calendar" cho 1 cơ hội — dùng cơ chế
 * calendar.google.com/render (KHÔNG cần OAuth, KHÔNG đăng nhập Google, KHÔNG
 * gọi Calendar API). Bấm vào mở tab mới, người dùng tự lưu bằng tài khoản
 * Google của chính họ — Op4U không bao giờ chạm vào tài khoản Calendar của
 * ai, giữ đúng nguyên tắc "không tài khoản, không đăng nhập" (FR-012).
 *
 * Trả về null nếu opportunity không có deadlineDate (ngày cụ thể xác nhận
 * từ nguồn thật) — không suy đoán ngày, không hiện nút khi không chắc chắn.
 */
export function buildGoogleCalendarUrl(opportunity: Opportunity): string | null {
  if (!opportunity.deadlineDate) return null;

  const start = toCalendarDateFormat(opportunity.deadlineDate);
  const end = nextDayCalendarFormat(opportunity.deadlineDate);

  const detailsLines = [opportunity.description, opportunity.matchNote];
  const firstSource = opportunity.sources[0];
  if (firstSource) {
    detailsLines.push(`Nguồn: ${firstSource.url}`);
  }

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: `Hạn nộp: ${opportunity.title}`,
    dates: `${start}/${end}`,
    details: detailsLines.join("\n\n"),
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
