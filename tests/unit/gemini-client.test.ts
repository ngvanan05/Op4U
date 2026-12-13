import { beforeEach, describe, expect, it, vi } from "vitest";
import { describeGeminiError, getGeminiClient } from "../../lib/gemini-client";

// Hàm này cố ý console.error lỗi gốc để người phát triển debug được.
// Tắt tiếng trong test để output không bị nhiễu.
beforeEach(() => {
  vi.spyOn(console, "error").mockImplementation(() => {});
});

describe("describeGeminiError", () => {
  it("nhận diện lỗi 429/quota và trả về thông báo tiếng Việt thân thiện", () => {
    const rawQuotaError = new Error(
      '{"error":{"code":429,"message":"You exceeded your current quota, please check your plan and billing details.","status":"RESOURCE_EXHAUSTED"}}'
    );

    const message = describeGeminiError(rawQuotaError);

    expect(message).toContain("tạm chạm giới hạn");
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

    expect(message).toBe("Op4U đang gặp trục trặc khi tìm kiếm. Vui lòng thử lại sau ít phút.");
  });

  it("xử lý được giá trị không phải Error instance", () => {
    const message = describeGeminiError("chuỗi lỗi bất kỳ");
    expect(message).toBe("chuỗi lỗi bất kỳ");
  });

  it("KHÔNG bảo người dùng 'thử lại sau' với các lỗi cấu hình vĩnh viễn (403/404/401)", () => {
    // Thử lại sẽ không bao giờ hết với 3 lỗi này — nói vậy là nói dối.
    const permanent = [
      '{"error":{"code":403,"message":"Your project has been denied access. Please contact support.","status":"PERMISSION_DENIED"}}',
      '{"error":{"code":404,"message":"This model models/gemini-2.5-flash is no longer available to new users.","status":"NOT_FOUND"}}',
      '{"error":{"code":401,"message":"API key not valid. Please pass a valid API key.","status":"UNAUTHENTICATED"}}',
    ];

    for (const raw of permanent) {
      const message = describeGeminiError(new Error(raw));
      expect(message).not.toContain("thử lại");
      expect(message).toContain("lỗi cấu hình phía Op4U");
      expect(message).not.toContain("{"); // không lộ JSON kỹ thuật ra người dùng
    }
  });

  it("KHÔNG bảo người dùng 'quay lại sau' khi hết credit Prepay (429 nhưng chờ vô ích)", () => {
    // Lỗi này mang mã 429 giống hệt lỗi vượt hạn mức, nhưng bản chất ngược
    // nhau: vượt hạn mức thì chờ là hết, hết tiền thì chờ mãi cũng không hết.
    const message = describeGeminiError(
      new Error(
        '{"error":{"code":429,"message":"Your prepayment credits are depleted. Please go to AI Studio to manage your project and billing.","status":"RESOURCE_EXHAUSTED"}}'
      )
    );

    expect(message).not.toContain("quay lại sau");
    expect(message).toContain("phía Op4U");
    expect(message).not.toContain("{"); // không lộ chi tiết billing ra người dùng
  });

  it("vẫn phân biệt được vượt hạn mức thật với hết credit", () => {
    const overQuota = describeGeminiError(
      new Error('{"error":{"code":429,"message":"Quota exceeded for quota metric","status":"RESOURCE_EXHAUSTED"}}')
    );
    // Vượt hạn mức thì chờ CÓ ích — thông báo phải khác hẳn nhánh hết credit.
    expect(overQuota).toContain("quay lại sau");
  });

  it("lỗi 403 (project bị từ chối) cho thông báo riêng, không rơi vào nhánh chung", () => {
    const message = describeGeminiError(
      new Error('{"error":{"code":403,"message":"Your project has been denied access.","status":"PERMISSION_DENIED"}}')
    );
    expect(message).toContain("khoá API bị từ chối");
  });

  it("luôn ghi lỗi gốc ra console để người phát triển debug được", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});
    describeGeminiError(new Error("chi tiết kỹ thuật cần giữ lại cho dev"));
    expect(spy).toHaveBeenCalledWith(
      "[Op4U][Gemini] Lỗi gốc:",
      "chi tiết kỹ thuật cần giữ lại cho dev"
    );
  });
});

describe("Gemini API key supplied by the visitor", () => {
  it("creates a separate client for each request", () => {
    const key = "test-personal-key";
    expect(getGeminiClient(key)).not.toBe(getGeminiClient(key));
  });

  it("keeps provider error details out of the response and logs", () => {
    const log = vi.mocked(console.error);
    log.mockClear();
    const secret = "test-personal-key";
    const message = describeGeminiError(new Error(`API_KEY_INVALID: ${secret}`), true);
    expect(message).toContain("Gemini từ chối API key");
    expect(message).not.toContain(secret);
    expect(log).not.toHaveBeenCalled();
  });
});
