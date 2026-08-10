import { describe, expect, it } from "vitest";
import { applyCitationGate } from "../../lib/citation-gate";
import type { Opportunity } from "../../lib/types";

function makeOpportunity(overrides: Partial<Opportunity> = {}): Opportunity {
  return {
    id: "opp_1",
    groupId: "scholarship",
    tier: "vn",
    title: "Học bổng mẫu",
    description: "Mô tả mẫu",
    matchNote: "Đây là cơ hội có khả năng phù hợp, dựa trên Nguồn X — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ.",
    sources: [{ title: "Nguồn X", url: "https://example.com" }],
    deadline: null,
    deadlineDate: null,
    requiredDocuments: [],
    ...overrides,
  };
}

describe("applyCitationGate", () => {
  it("loại bỏ cơ hội không có nguồn (sources rỗng)", () => {
    const withSource = makeOpportunity();
    const withoutSource = makeOpportunity({ id: "opp_2", sources: [] });

    const result = applyCitationGate([withSource, withoutSource]);

    expect(result).toHaveLength(1);
    expect(result[0].id).toBe("opp_1");
  });

  it("giữ lại cơ hội có ít nhất 1 nguồn", () => {
    const opp = makeOpportunity();
    const result = applyCitationGate([opp]);
    expect(result).toEqual([opp]);
  });

  it("trả về mảng rỗng nếu không có cơ hội nào có nguồn", () => {
    const result = applyCitationGate([
      makeOpportunity({ id: "a", sources: [] }),
      makeOpportunity({ id: "b", sources: [] }),
    ]);
    expect(result).toEqual([]);
  });

  it("xử lý mảng rỗng đầu vào", () => {
    expect(applyCitationGate([])).toEqual([]);
  });
});
