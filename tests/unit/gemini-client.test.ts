import { describe, expect, it } from "vitest";
import { describeGeminiError } from "../../lib/gemini-client";

describe("describeGeminiError", () => {
  it("nhận diện lỗi 429/quota và trả về thông báo tiếng Việt thân thiện", () => {
    const rawQuotaError = new Error(
      '{"error":{"code":429,"message":"You exceeded your current quota, please check your plan and billing details.","status":"RESOURCE_EXHAUSTED"}}'
    );

    const message = describeGeminiError(rawQuotaError);

    expect(message).toContain("hết lượt tìm kiếm miễn phí");
    expect(message).not.toContain("RESOURCE_EXHAUSTED");
    expect(message).not.toContain("{");
  });

  it("giữ nguyên thông báo ngắn tự viết trong code (vd thiếu API key)", () => {
    const message = describeGeminiError(
      new Error("GEMINI_API_KEY chưa được cấu hình. Thêm vào .env.local (xem .env.example).")
    );

    expect(message).toBe("GEMINI_API_KEY chưa được cấu hình. Thêm vào .env.local (xem .env.example).");
  });

  it("thay thế lỗi JSON thô/dài bằng thông báo chung, không lộ chi tiết kỹ thuật", () => {
    const rawLongError = new Error(
      `{"error":{"code":500,"message":"Internal error occurred while processing the request with a lot of extra technical detail that should never reach an end user of this application"}}`
    );

    const message = describeGeminiError(rawLongError);

    expect(message).toBe("Không thể kết nối tới Gemini API lúc này. Vui lòng thử lại sau.");
  });

  it("xử lý được giá trị không phải Error instance", () => {
    const message = describeGeminiError("chuỗi lỗi bất kỳ");
    expect(message).toBe("chuỗi lỗi bất kỳ");
  });
});
