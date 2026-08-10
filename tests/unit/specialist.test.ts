import { describe, expect, it } from "vitest";
import { attachSources, type GroundingMetadata, type RawSpecialistOpportunity } from "../../lib/agents/specialist";

describe("attachSources", () => {
  it("KHÔNG gán nhầm nguồn giữa 2 cơ hội nằm gần nhau trong response (bug đã xảy ra trên demo thật)", () => {
    // Tái hiện đúng lỗi thật: "Học bổng Chính phủ NĐ 179/2026" và "Học bổng
    // Chevening" nằm gần nhau trong JSON — trước khi sửa, cửa sổ dung sai cố
    // định ±200 ký tự khiến 2 cơ hội "lấn" sang vùng grounding của nhau.
    const titleA = "Học bổng Chính phủ Nghị định 179/2026";
    const descA = "Mô tả ngắn cho cơ hội A";
    const titleB = "Học bổng Chevening";
    const descB = "Mô tả ngắn cho cơ hội B";

    // Chỉ cách nhau vài chục ký tự — với logic cũ (±200, không cắt theo ranh
    // giới cơ hội liền kề) chắc chắn 2 cửa sổ sẽ chồng lấn lên nhau.
    const responseText = `{"opportunities":[{"id":"a","title":"${titleA}","description":"${descA}"},{"id":"b","title":"${titleB}","description":"${descB}"}]}`;

    const posA = responseText.indexOf(titleA);
    const posB = responseText.indexOf(titleB);

    const raw: RawSpecialistOpportunity[] = [
      { id: "a", title: titleA, description: descA },
      { id: "b", title: titleB, description: descB },
    ];

    const metadata: GroundingMetadata = {
      groundingChunks: [
        { web: { uri: "https://vanban.chinhphu.vn/nd-179-2026", title: "Cổng thông tin Chính phủ" } },
        { web: { uri: "https://www.chevening.org/scholarship", title: "Chevening Scholarships" } },
      ],
      groundingSupports: [
        // Segment thật của A: nằm sát ngay vị trí title A, dẫn tới chunk 0 (nguồn đúng của A)
        { segment: { startIndex: posA, endIndex: posA + titleA.length }, groundingChunkIndices: [0] },
        // Segment thật của B: nằm sát ngay vị trí title B, dẫn tới chunk 1 (nguồn đúng của B)
        { segment: { startIndex: posB, endIndex: posB + titleB.length }, groundingChunkIndices: [1] },
      ],
    };

    const result = attachSources(raw, responseText, metadata);
    const [oppA, oppB] = result;

    expect(oppA.sources).toHaveLength(1);
    expect(oppA.sources[0].url).toBe("https://vanban.chinhphu.vn/nd-179-2026");

    expect(oppB.sources).toHaveLength(1);
    expect(oppB.sources[0].url).toBe("https://www.chevening.org/scholarship");
  });

  it("gán đúng nguồn khi có 3 cơ hội liên tiếp, không cơ hội nào lấy nhầm nguồn của 2 cơ hội còn lại", () => {
    const opps = ["A", "B", "C"].map((label) => ({
      id: label,
      title: `Cơ hội ${label}`,
      description: `Mô tả ${label}`,
    }));

    const responseText = JSON.stringify({
      opportunities: opps.map((o) => ({ id: o.id, title: o.title, description: o.description })),
    });

    const positions = opps.map((o) => responseText.indexOf(o.title));

    const metadata: GroundingMetadata = {
      groundingChunks: [
        { web: { uri: "https://a.example.com", title: "Nguồn A" } },
        { web: { uri: "https://b.example.com", title: "Nguồn B" } },
        { web: { uri: "https://c.example.com", title: "Nguồn C" } },
      ],
      groundingSupports: positions.map((pos, i) => ({
        segment: { startIndex: pos, endIndex: pos + opps[i].title.length },
        groundingChunkIndices: [i],
      })),
    };

    const result = attachSources(opps, responseText, metadata);

    expect(result[0].sources.map((s) => s.url)).toEqual(["https://a.example.com"]);
    expect(result[1].sources.map((s) => s.url)).toEqual(["https://b.example.com"]);
    expect(result[2].sources.map((s) => s.url)).toEqual(["https://c.example.com"]);
  });

  it("loại bỏ nguồn không phải http(s) (phòng thủ chiều sâu trước khi render href)", () => {
    const raw: RawSpecialistOpportunity[] = [{ id: "a", title: "Cơ hội A", description: "Mô tả" }];
    const responseText = `{"opportunities":[{"id":"a","title":"Cơ hội A","description":"Mô tả"}]}`;
    const pos = responseText.indexOf("Cơ hội A");

    const metadata: GroundingMetadata = {
      groundingChunks: [{ web: { uri: "javascript:alert(1)", title: "Nguồn độc hại" } }],
      groundingSupports: [
        { segment: { startIndex: pos, endIndex: pos + "Cơ hội A".length }, groundingChunkIndices: [0] },
      ],
    };

    const result = attachSources(raw, responseText, metadata);
    expect(result[0].sources).toEqual([]);
  });

  it("gán toàn bộ grounding chunks nếu chỉ có đúng 1 cơ hội và không match được đoạn cụ thể (fallback an toàn)", () => {
    const raw: RawSpecialistOpportunity[] = [{ id: "a", title: "Không xuất hiện trong responseText", description: "" }];
    const responseText = `{"opportunities":[{"id":"a","title":"Tên khác hẳn"}]}`;

    const metadata: GroundingMetadata = {
      groundingChunks: [{ web: { uri: "https://example.com", title: "Nguồn duy nhất" } }],
      groundingSupports: [],
    };

    const result = attachSources(raw, responseText, metadata);
    expect(result[0].sources).toEqual([{ title: "Nguồn duy nhất", url: "https://example.com" }]);
  });

  it("trả về sources rỗng nếu không match được và có nhiều hơn 1 cơ hội (không dùng fallback gán bừa)", () => {
    const raw: RawSpecialistOpportunity[] = [
      { id: "a", title: "Không khớp A", description: "" },
      { id: "b", title: "Không khớp B", description: "" },
    ];
    const responseText = `{"opportunities":[{"title":"Khác hẳn 1"},{"title":"Khác hẳn 2"}]}`;

    const metadata: GroundingMetadata = {
      groundingChunks: [{ web: { uri: "https://example.com", title: "X" } }],
      groundingSupports: [],
    };

    const result = attachSources(raw, responseText, metadata);
    expect(result[0].sources).toEqual([]);
    expect(result[1].sources).toEqual([]);
  });

  it("chấp nhận deadlineDate đúng format YYYY-MM-DD và là ngày lịch thật", () => {
    const raw: RawSpecialistOpportunity[] = [
      { id: "a", title: "Cơ hội A", description: "", deadlineDate: "2026-09-30" },
    ];
    const result = attachSources(raw, "{}", { groundingChunks: [], groundingSupports: [] });
    expect(result[0].deadlineDate).toBe("2026-09-30");
  });

  it("loại bỏ deadlineDate sai format hoặc là ngày ảo (vd 30/2), không suy đoán/sửa lại", () => {
    const cases = ["30/9/2026", "2026-13-01", "2026-02-30", "còn 12 ngày", ""];
    for (const deadlineDate of cases) {
      const raw: RawSpecialistOpportunity[] = [{ id: "a", title: "Cơ hội A", description: "", deadlineDate }];
      const result = attachSources(raw, "{}", { groundingChunks: [], groundingSupports: [] });
      expect(result[0].deadlineDate).toBeNull();
    }
  });

  it("deadlineDate là null nếu Gemini không trả field này", () => {
    const raw: RawSpecialistOpportunity[] = [{ id: "a", title: "Cơ hội A", description: "" }];
    const result = attachSources(raw, "{}", { groundingChunks: [], groundingSupports: [] });
    expect(result[0].deadlineDate).toBeNull();
  });
});
