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

/*
 * ĐỌC TRƯỚC KHI ĐỔI MODEL Ở DƯỚI.
 *
 * Model không thể chọn độc lập với API key. Search grounding — thứ khiến Op4U
 * là Op4U — bị Google giới hạn theo CẢ model LẪN loại tài khoản:
 *
 *   Free tier, project cũ  → chỉ Gemini 2.x chạy được search (1.500 lượt/tháng)
 *   Free tier, project mới → KHÔNG model nào chạy được, xem bên dưới
 *   Đã bật billing         → Gemini 3.x chạy được (5.000 lượt/tháng miễn phí)
 *
 * Với project mới trên free tier, cả hai họ model đều bị chặn nhưng theo hai
 * kiểu khác nhau, nên rất dễ tưởng là lỗi code:
 *   - Gemini 2.x → 404 "no longer available to new users" (model bị khai tử)
 *   - Gemini 3.x → 429 RESOURCE_EXHAUSTED khi bật search (hạn mức search = 0)
 *
 * Không có cách vòng nào ở tầng code. Đổi model chỉ đổi kiểu lỗi gặp phải.
 *
 * Bảng đối chiếu đầy đủ + cách chẩn đoán: README.md, mục "API key và model
 * phải khớp nhau".
 */

/** Model dùng cho Lớp 1 (Điều phối) — nhẹ, KHÔNG bật search nên không dính giới hạn trên. */
export const ROUTER_MODEL = "gemini-flash-lite-latest";

/**
 * Model dùng cho Lớp 2 (Chuyên đề) — cần reasoning tốt hơn để search + lọc nguồn.
 * Đây là model DUY NHẤT bật Search grounding, nên cũng là chỗ duy nhất chịu
 * ràng buộc key ↔ model nói trên.
 *
 * Giá trị hiện tại nhắm tới tài khoản ĐÃ BẬT BILLING. Nếu dùng key free tier
 * từ project cũ, đổi thành "gemini-2.5-flash".
 *
 * Dùng alias "-latest" thay vì ghim version cứng vì Google đã từng khai tử
 * model ghim cứng giữa chừng — alias tự trỏ sang bản còn được hỗ trợ.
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
 *
 * Nguyên tắc phân loại: người dùng cần biết ĐÚNG MỘT điều — thử lại có ích
 * hay không. Bảo "thử lại sau ít phút" cho một lỗi vĩnh viễn (khoá API sai,
 * project bị cấm, model bị khai tử) là nói dối họ, khiến họ ngồi đợi một thứ
 * không bao giờ đến.
 *
 * Hàm này chạy phía server nên luôn ghi lỗi gốc ra log — nếu không, chi tiết
 * kỹ thuật bị nuốt hoàn toàn và chính người phát triển cũng không biết
 * chuyện gì đã xảy ra.
 */
export function describeGeminiError(err: unknown): string {
  const raw = err instanceof Error ? err.message : String(err);

  console.error("[Op4U][Gemini] Lỗi gốc:", raw);

  // --- Nhóm 1: lỗi TẠM THỜI, thử lại có ích ---
  if (/429|quota|resource_exhausted/i.test(raw)) {
    return "Op4U đã tìm kiếm rất nhiều hôm nay và tạm chạm giới hạn. Vui lòng quay lại sau nhé — cảm ơn bạn đã thông cảm.";
  }

  // --- Nhóm 2: lỗi CẤU HÌNH, thử lại KHÔNG bao giờ hết ---
  if (/\b403\b|permission_denied|denied access/i.test(raw)) {
    return "Op4U hiện không truy cập được dịch vụ tìm kiếm do khoá API bị từ chối. Đây là lỗi cấu hình phía Op4U, không phải do bạn — vui lòng báo cho người quản trị.";
  }

  if (/\b404\b|not_found|no longer available/i.test(raw)) {
    return "Op4U đang cấu hình một mô hình AI không còn khả dụng. Đây là lỗi cấu hình phía Op4U, không phải do bạn — vui lòng báo cho người quản trị.";
  }

  if (/\b401\b|api key not valid|unauthenticated/i.test(raw)) {
    return "Khoá API của Op4U không hợp lệ. Đây là lỗi cấu hình phía Op4U, không phải do bạn — vui lòng báo cho người quản trị.";
  }

  // Thông báo tự viết trong code (vd thiếu GEMINI_API_KEY) thường ngắn và
  // không phải JSON — cho hiển thị nguyên văn. Lỗi thô từ SDK (dài, thường
  // bắt đầu bằng "{") thì thay bằng thông báo chung, tránh lộ chi tiết kỹ thuật.
  if (raw.length < 150 && !raw.trim().startsWith("{")) {
    return raw;
  }

  return "Op4U đang gặp trục trặc khi tìm kiếm. Vui lòng thử lại sau ít phút.";
}
