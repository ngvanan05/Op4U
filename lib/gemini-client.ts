import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

/**
 * Client Gemini dùng chung, khởi tạo lười (lazy) từ GEMINI_API_KEY.
 * Chỉ được gọi từ code phía server (Route Handlers) — không bao giờ import
 * file này từ component client, vì API key là secret.
 */
export function getGeminiClient(): GoogleGenAI {
  if (cachedClient) return cachedClient;

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY chưa được cấu hình. Thêm vào .env.local (xem .env.example)."
    );
  }

  cachedClient = new GoogleGenAI({ apiKey });
  return cachedClient;
}

/** Model dùng cho Lớp 1 (Điều phối) và Lớp 3 (Tổng hợp) — nhẹ, không cần search. */
export const ROUTER_MODEL = "gemini-flash-lite-latest";

/**
 * Model dùng cho Lớp 2 (Chuyên đề) — cần reasoning tốt hơn để search + lọc nguồn.
 * Dùng alias "-latest" (không ghim version cụ thể như "gemini-2.5-flash") vì
 * Google đã từng khai tử model ghim cứng cho tài khoản mới (404 "no longer
 * available to new users") — alias tự trỏ sang model còn được hỗ trợ.
 */
export const SPECIALIST_MODEL = "gemini-flash-latest";

/**
 * Trích JSON từ text trả về của Gemini, bỏ qua các wrapper markdown code block
 * (```json ... ```) mà model đôi khi tự thêm dù đã được yêu cầu trả JSON thuần.
 */
export function extractJson<T>(text: string): T | null {
  const cleaned = text.replace(/```json|```/g, "").trim();
  try {
    return JSON.parse(cleaned) as T;
  } catch {
    return null;
  }
}

/**
 * Chuyển lỗi từ Gemini SDK (thường là JSON kỹ thuật rất dài, không nên cho
 * người dùng cuối thấy) thành thông báo tiếng Việt ngắn gọn, dễ hiểu.
 */
export function describeGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);

  if (/429|quota|resource_exhausted/i.test(raw)) {
    return "Đã hết lượt tìm kiếm miễn phí cho hôm nay (giới hạn Gemini API free tier). Vui lòng thử lại sau, hoặc nâng cấp gói API tại Google AI Studio.";
  }

  // Thông báo tự viết trong code (vd thiếu GEMINI_API_KEY) thường ngắn và
  // không phải JSON — cho hiển thị nguyên văn. Lỗi thô từ SDK (dài, thường
  // bắt đầu bằng "{") thì thay bằng thông báo chung, tránh lộ chi tiết kỹ thuật.
  if (raw.length < 150 && !raw.trim().startsWith("{")) {
    return raw;
  }

  return "Không thể kết nối tới Gemini API lúc này. Vui lòng thử lại sau.";
}
