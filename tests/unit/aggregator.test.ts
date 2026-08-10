import { describe, expect, it } from "vitest";
import { aggregateResults } from "../../lib/agents/aggregator";
import type { SpecialistResult } from "../../lib/types";

const MATCH_NOTE_PATTERN = /^Đây là cơ hội có khả năng phù hợp, dựa trên .+ — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ\.$/;

function makeSpecialistResult(overrides: Partial<SpecialistResult> = {}): SpecialistResult {
  return {
    groupId: "scholarship",
    tier: "vn",
    rawOpportunities: [
      {
        id: "opp_1",
        title: "Học bổng A",
        description: "Mô tả A",
        sources: [{ title: "Bộ GD&ĐT", url: "https://example.com/a" }],
        deadline: null,
        deadlineDate: null,
        requiredDocuments: [],
      },
    ],
    searchQueriesUsed: ["học bổng thạc sĩ việt nam"],
    ...overrides,
  };
}

describe("aggregateResults", () => {
  it("sinh matchNote bằng template cố định, KHÔNG dùng text tự do — kể cả khi input mock chứa 'đủ điều kiện'", () => {
    const specialistResult = makeSpecialistResult({
      rawOpportunities: [
        {
          id: "opp_1",
          title: "Học bổng A",
          // Cố tình mock 1 description "nguy hiểm" — matchNote KHÔNG được lấy từ đây.
          description: "Bạn ĐỦ ĐIỀU KIỆN nhận học bổng này 100%!!!",
          sources: [{ title: "Bộ GD&ĐT", url: "https://example.com/a" }],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
      ],
    });

    const result = aggregateResults([specialistResult], ["scholarship"], "vn");
    const opp = result.groups[0].opportunities[0];

    expect(opp.matchNote).toMatch(MATCH_NOTE_PATTERN);
    expect(opp.matchNote).not.toContain("đủ điều kiện");
    expect(opp.matchNote).not.toContain("ĐỦ ĐIỀU KIỆN");
    expect(opp.matchNote).toContain("Bộ GD&ĐT");
  });

  it("loại bỏ cơ hội không có nguồn thật qua citation gate", () => {
    const specialistResult = makeSpecialistResult({
      rawOpportunities: [
        {
          id: "has-source",
          title: "A",
          description: "",
          sources: [{ title: "X", url: "https://x.com" }],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
        {
          id: "no-source",
          title: "B",
          description: "",
          sources: [],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
      ],
    });

    const result = aggregateResults([specialistResult], ["scholarship"], "vn");

    expect(result.groups[0].opportunities).toHaveLength(1);
    expect(result.groups[0].opportunities[0].id).toBe("has-source");
  });

  it("xếp hạng cơ hội có nhiều nguồn hơn lên trước", () => {
    const specialistResult = makeSpecialistResult({
      rawOpportunities: [
        {
          id: "one-source",
          title: "A",
          description: "",
          sources: [{ title: "X", url: "https://x.com" }],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
        {
          id: "two-sources",
          title: "B",
          description: "",
          sources: [
            { title: "X", url: "https://x.com" },
            { title: "Y", url: "https://y.com" },
          ],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
      ],
    });

    const result = aggregateResults([specialistResult], ["scholarship"], "vn");

    expect(result.groups[0].opportunities.map((o) => o.id)).toEqual(["two-sources", "one-source"]);
  });

  it("tính tổng totalSearchQueriesUsed từ mọi nhóm", () => {
    const a = makeSpecialistResult({ groupId: "scholarship", searchQueriesUsed: ["q1", "q2"] });
    const b = makeSpecialistResult({ groupId: "career", searchQueriesUsed: ["q3"] });

    const result = aggregateResults([a, b], ["scholarship", "career"], "vn");

    expect(result.totalSearchQueriesUsed).toBe(3);
  });

  it("giữ nguyên tier và selectedGroups trong response", () => {
    const result = aggregateResults([makeSpecialistResult()], ["scholarship"], "global");
    expect(result.tier).toBe("global");
    expect(result.selectedGroups).toEqual(["scholarship"]);
    expect(result.status).toBe("ok");
  });

  it("giữ nguyên deadline/deadlineDate/requiredDocuments từ raw opportunity, không suy đoán khi null/rỗng", () => {
    const specialistResult = makeSpecialistResult({
      rawOpportunities: [
        {
          id: "with-deadline",
          title: "A",
          description: "",
          sources: [{ title: "X", url: "https://x.com" }],
          deadline: "Hạn chót: 30/9/2026",
          deadlineDate: "2026-09-30",
          requiredDocuments: ["CCCD", "Bảng điểm"],
        },
        {
          id: "without-deadline",
          title: "B",
          description: "",
          sources: [{ title: "X", url: "https://x.com" }],
          deadline: null,
          deadlineDate: null,
          requiredDocuments: [],
        },
      ],
    });

    const result = aggregateResults([specialistResult], ["scholarship"], "vn");
    const [withDeadline, withoutDeadline] = result.groups[0].opportunities;

    expect(withDeadline.deadline).toBe("Hạn chót: 30/9/2026");
    expect(withDeadline.deadlineDate).toBe("2026-09-30");
    expect(withDeadline.requiredDocuments).toEqual(["CCCD", "Bảng điểm"]);
    expect(withoutDeadline.deadline).toBeNull();
    expect(withoutDeadline.deadlineDate).toBeNull();
    expect(withoutDeadline.requiredDocuments).toEqual([]);
  });

  it("gán searchQueries của mỗi nhóm từ searchQueriesUsed của specialist result tương ứng", () => {
    const a = makeSpecialistResult({ groupId: "scholarship", searchQueriesUsed: ["q1", "q2"] });
    const b = makeSpecialistResult({ groupId: "career", searchQueriesUsed: ["q3"] });

    const result = aggregateResults([a, b], ["scholarship", "career"], "vn");

    expect(result.groups[0].searchQueries).toEqual(["q1", "q2"]);
    expect(result.groups[1].searchQueries).toEqual(["q3"]);
  });

  it("giữ error của nhóm nếu specialist trả lỗi, opportunities rỗng", () => {
    const result = aggregateResults(
      [makeSpecialistResult({ rawOpportunities: [], error: "Hết quota search" })],
      ["scholarship"],
      "vn"
    );
    expect(result.groups[0].opportunities).toEqual([]);
    expect(result.groups[0].error).toBe("Hết quota search");
  });
});
