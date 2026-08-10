import { describe, expect, it } from "vitest";
import { buildGoogleCalendarUrl } from "../../lib/google-calendar";
import type { Opportunity } from "../../lib/types";

function makeOpportunity(overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    id: "opp_1",
    groupId: "scholarship",
    tier: "vn",
    title: "Học bổng Chevening",
    description: "Học bổng toàn phần của Chính phủ Anh",
    matchNote: "Đây là cơ hội có khả năng phù hợp, dựa trên chevening.org — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ.",
    sources: [{ title: "chevening.org", url: "https://www.chevening.org/scholarship" }],
    deadline: "Hạn chót: 30/9/2026",
    deadlineDate: "2026-09-30",
    requiredDocuments: [],
    ...overrides,
  };
}

describe("buildGoogleCalendarUrl", () => {
  it("trả về null nếu không có deadlineDate — không suy đoán, không hiện nút", () => {
    expect(buildGoogleCalendarUrl(makeOpportunity({ deadlineDate: null }))).toBeNull();
  });

  it("build link calendar.google.com/render, KHÔNG cần OAuth, dùng action=TEMPLATE", () => {
    const url = buildGoogleCalendarUrl(makeOpportunity());
    expect(url).not.toBeNull();
    expect(url!.startsWith("https://calendar.google.com/calendar/render?")).toBe(true);

    const params = new URL(url!).searchParams;
    expect(params.get("action")).toBe("TEMPLATE");
  });

  it("dates là sự kiện cả ngày YYYYMMDD/YYYYMMDD (ngày kết thúc = ngày kế tiếp)", () => {
    const url = buildGoogleCalendarUrl(makeOpportunity({ deadlineDate: "2026-09-30" }));
    const params = new URL(url!).searchParams;
    expect(params.get("dates")).toBe("20260930/20261001");
  });

  it("tính đúng ngày kế tiếp khi deadline rơi vào cuối tháng/cuối năm", () => {
    const url = buildGoogleCalendarUrl(makeOpportunity({ deadlineDate: "2026-12-31" }));
    const params = new URL(url!).searchParams;
    expect(params.get("dates")).toBe("20261231/20270101");
  });

  it("text chứa tên cơ hội, details chứa mô tả + nguồn thật", () => {
    const url = buildGoogleCalendarUrl(makeOpportunity());
    const params = new URL(url!).searchParams;

    expect(params.get("text")).toContain("Học bổng Chevening");
    expect(params.get("details")).toContain("Học bổng toàn phần của Chính phủ Anh");
    expect(params.get("details")).toContain("https://www.chevening.org/scholarship");
  });

  it("không lỗi khi opportunity không có sources (dù trên thực tế citation gate đã lọc trước đó)", () => {
    const url = buildGoogleCalendarUrl(makeOpportunity({ sources: [] }));
    expect(url).not.toBeNull();
  });
});
