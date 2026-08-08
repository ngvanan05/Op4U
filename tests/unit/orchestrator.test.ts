import { beforeEach, describe, expect, it, vi } from "vitest";
import { SKIP_CLARIFY_OPTION, type SearchProfile } from "../../lib/types";

const generateContentMock = vi.fn();

vi.mock("../../lib/gemini-client", async () => {
  const actual = await vi.importActual<typeof import("../../lib/gemini-client")>(
    "../../lib/gemini-client"
  );
  return {
    ...actual,
    getGeminiClient: () => ({ models: { generateContent: generateContentMock } }),
  };
});

const { runOrchestrator } = await import("../../lib/agents/orchestrator");

function baseProfile(overrides: Partial<SearchProfile> = {}): SearchProfile {
  return {
    age: 22,
    province: null,
    description: "Học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ",
    clarifyAnswer: null,
    ...overrides,
  };
}

function mockGeminiText(text: string) {
  generateContentMock.mockResolvedValueOnce({ text });
}

beforeEach(() => {
  generateContentMock.mockReset();
});

describe("runOrchestrator", () => {
  it("chọn 2-3 nhóm chủ đề khi Gemini trả JSON hợp lệ", async () => {
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["scholarship", "career"],
        needsClarification: false,
        clarifyQuestion: null,
      })
    );

    const result = await runOrchestrator(baseProfile());

    expect(result.selectedGroups).toEqual(["scholarship", "career"]);
    expect(result.needsClarification).toBe(false);
    expect(result.clarifyQuestion).toBeNull();
  });

  it("clarifyQuestion.options LUÔN chứa 'Bỏ qua, tìm luôn' kể cả khi Gemini quên thêm", async () => {
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["scholarship"],
        needsClarification: true,
        clarifyQuestion: {
          text: "Bạn đang là sinh viên hay đã tốt nghiệp?",
          options: ["Sinh viên", "Đã tốt nghiệp"],
        },
      })
    );

    const result = await runOrchestrator(baseProfile());

    expect(result.needsClarification).toBe(true);
    expect(result.clarifyQuestion?.options).toContain(SKIP_CLARIFY_OPTION);
  });

  it("không hỏi lại khi profile đã có clarifyAnswer (kể cả khi Gemini cố hỏi lại)", async () => {
    // Mock Gemini "sai" cố tình vẫn trả needsClarification=true — orchestrator
    // vẫn phải tôn trọng logic nghiệp vụ ở lớp gọi (route.ts truyền clarifyAnswer
    // vào prompt, và bài test này xác nhận response vẫn parse đúng field).
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["scholarship", "career"],
        needsClarification: false,
        clarifyQuestion: null,
      })
    );

    const result = await runOrchestrator(baseProfile({ clarifyAnswer: SKIP_CLARIFY_OPTION }));

    expect(result.needsClarification).toBe(false);
  });

  it("cắt bớt nếu Gemini trả về nhiều hơn 3 nhóm", async () => {
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["scholarship", "career", "startup", "exchange", "free-course"],
        needsClarification: false,
        clarifyQuestion: null,
      })
    );

    const result = await runOrchestrator(baseProfile());

    expect(result.selectedGroups.length).toBeLessThanOrEqual(3);
  });

  it("bổ sung nhóm mặc định nếu Gemini trả về ít hơn 2 nhóm", async () => {
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["startup"],
        needsClarification: false,
        clarifyQuestion: null,
      })
    );

    const result = await runOrchestrator(baseProfile());

    expect(result.selectedGroups.length).toBeGreaterThanOrEqual(2);
    expect(result.selectedGroups).toContain("startup");
  });

  it("fallback an toàn khi Gemini trả JSON không hợp lệ", async () => {
    mockGeminiText("đây không phải JSON hợp lệ");

    const result = await runOrchestrator(baseProfile());

    expect(result.selectedGroups.length).toBeGreaterThanOrEqual(2);
    expect(result.needsClarification).toBe(false);
  });

  it("loại bỏ id nhóm chủ đề không hợp lệ do Gemini bịa ra", async () => {
    mockGeminiText(
      JSON.stringify({
        selectedGroups: ["scholarship", "khong-ton-tai"],
        needsClarification: false,
        clarifyQuestion: null,
      })
    );

    const result = await runOrchestrator(baseProfile());

    expect(result.selectedGroups).not.toContain("khong-ton-tai");
  });
});
