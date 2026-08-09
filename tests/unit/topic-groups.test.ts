import { describe, expect, it } from "vitest";
import { getTopicGroup } from "../../lib/topic-groups";
import { SKIP_CLARIFY_OPTION, type SearchProfile } from "../../lib/types";

function baseProfile(overrides: Partial<SearchProfile> = {}): SearchProfile {
  return {
    age: 22,
    province: null,
    description: "Học CNTT, đã tốt nghiệp",
    clarifyAnswer: null,
    ...overrides,
  };
}

describe("buildSpecialistPrompt — clarifyAnswer trong prompt", () => {
  it("KHÔNG đưa 'Bỏ qua, tìm luôn' vào prompt như thể là thông tin làm rõ thật (regression: so sánh nhầm với literal 'skip')", () => {
    const prompt = getTopicGroup("scholarship").buildPrompt(
      baseProfile({ clarifyAnswer: SKIP_CLARIFY_OPTION }),
      "vn"
    );

    expect(prompt).not.toContain(`Thông tin làm rõ thêm: "${SKIP_CLARIFY_OPTION}"`);
  });

  it("CÓ đưa câu trả lời làm rõ thật vào prompt khi người dùng thực sự trả lời", () => {
    const prompt = getTopicGroup("scholarship").buildPrompt(
      baseProfile({ clarifyAnswer: "Đã tốt nghiệp" }),
      "vn"
    );

    expect(prompt).toContain('Thông tin làm rõ thêm: "Đã tốt nghiệp"');
  });

  it("không đưa dòng 'Thông tin làm rõ thêm' vào prompt khi clarifyAnswer là null", () => {
    const prompt = getTopicGroup("scholarship").buildPrompt(baseProfile({ clarifyAnswer: null }), "vn");

    expect(prompt).not.toContain("Thông tin làm rõ thêm");
  });
});
