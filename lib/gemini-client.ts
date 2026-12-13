import { GoogleGenAI } from "@google/genai";

let cachedClient: GoogleGenAI | null = null;

export class MissingGeminiKeyError extends Error {
  constructor() {
    super("Nhập API key Gemini trên trang tìm kiếm để tiếp tục.");
  }
}

/*
 * HAI ĐƯỜNG VÀO GEMINI — chọn bằng biến môi trường, không phải bằng sửa code.
 *
 * Cùng một model, cùng một request, cùng một cách đọc response. Khác nhau duy
 * nhất ở CÁCH TÍNH TIỀN và CÁCH XÁC THỰC:
 *
 *   Gemini Developer API (AI Studio)  → API key  → ví Prepay, phải nạp trước
 *   Vertex AI (Google Cloud)          → ADC      → hoá đơn Cloud, trả sau
 *
 * Vì sao cần cả hai: từ 03/2026 Google buộc tài khoản AI Studio mới đi theo
 * Prepay, và KHÔNG cho chuyển Prepay → Postpay. Hết credit là mọi key trên tài
 * khoản chết cùng lúc (429 "prepayment credits are depleted"). Vertex AI không
 * dính ràng buộc đó vì nó dùng Cloud Billing tiêu chuẩn.
 *
 * Giữ cả hai đường còn để rollback được ngay: nếu Vertex trục trặc, đổi lại
 * một biến môi trường là về đường cũ, không phải deploy lại code.
 */

/** Vertex AI xác thực bằng ADC (không có API key trong request), nên đọc được từ nhiều nguồn. */
function createVertexClient(): GoogleGenAI {
  const project = process.env.GOOGLE_CLOUD_PROJECT;
  if (!project) {
    throw new Error(
      "GOOGLE_CLOUD_PROJECT chưa được cấu hình (bắt buộc khi bật Vertex AI). Xem .env.example."
    );
  }

  // "global" chứ không phải một region cụ thể: một số model Gemini 3.x chỉ
  // resolve ở endpoint global, đặt "us-central1" sẽ nhận 404 rất khó đoán.
  const location = process.env.GOOGLE_CLOUD_LOCATION || "global";

  return new GoogleGenAI({ vertexai: true, project, location });
}

function createDeveloperApiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new MissingGeminiKeyError();
  }

  return new GoogleGenAI({ apiKey });
}

/**
 * Client Gemini dùng chung, khởi tạo lười (lazy).
 * Chỉ được gọi từ code phía server (Route Handlers) — không bao giờ import
 * file này từ component client, vì API key là secret.
 */
export function getGeminiClient(apiKey?: string): GoogleGenAI {
  // Keys supplied by visitors belong to the current request only.
  if (apiKey) return new GoogleGenAI({ apiKey });
  if (cachedClient) return cachedClient;

  cachedClient =
    process.env.GOOGLE_GENAI_USE_VERTEXAI === "true"
      ? createVertexClient()
      : createDeveloperApiClient();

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
 *   AI Studio + Prepay     → Gemini 3.x chạy được, nhưng chết khi hết credit
 *   Vertex AI              → Gemini 3.x chạy được, tính vào hoá đơn Cloud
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

/*
 * Cho phép ghi đè bằng biến môi trường, vì tên model KHÔNG giống nhau giữa hai
 * đường vào: alias "-latest" là quy ước của AI Studio, Vertex AI thường yêu cầu
 * tên có version ("gemini-2.5-flash"). Có nút xoay này thì lúc gặp 404 chỉ phải
 * sửa .env.local, không phải sửa code rồi deploy lại.
 */

/** Model dùng cho Lớp 1 (Điều phối) — nhẹ, KHÔNG bật search nên không dính giới hạn trên. */
export const ROUTER_MODEL = process.env.OP4U_ROUTER_MODEL || "gemini-flash-lite-latest";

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
export const SPECIALIST_MODEL = process.env.OP4U_SPECIALIST_MODEL || "gemini-flash-latest";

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
export function describeGeminiError(err: unknown, usesPersonalKey = false): string {
  const raw = err instanceof Error ? err.message : String(err);

  if (err instanceof MissingGeminiKeyError) return err.message;

  if (usesPersonalKey) {
    if (/prepayment credits|credits are depleted|billing account/i.test(raw)) {
      return "Kiểm tra thanh toán và số dư của dự án Gemini gắn với key này.";
    }
    if (/429|quota|resource_exhausted/i.test(raw)) {
      return "Dự án Gemini của bạn đã chạm hạn mức. Kiểm tra quota Google Search grounding rồi thử lại.";
    }
    if (/api.key.not.valid|api_key_invalid|unauthenticated|permission.denied|\b40[13]\b/i.test(raw)) {
      return "Gemini từ chối API key. Kiểm tra key và quyền truy cập trong Google AI Studio.";
    }
    return "Gemini chưa xử lý được lượt tìm kiếm. Kiểm tra quyền dùng model và Google Search grounding rồi thử lại.";
  }

  console.error("[Op4U][Gemini] Lỗi gốc:", raw);

  // --- Nhóm 1: lỗi TẠM THỜI, thử lại có ích ---

  // Bẫy: hết credit Prepay cũng trả về 429 y hệt lỗi vượt hạn mức, nhưng bản
  // chất ngược nhau — vượt hạn mức thì chờ là hết, hết tiền thì chờ vô ích.
  // Phải bắt TRƯỚC nhánh 429 chung, nếu không sẽ bảo người dùng đợi mãi.
  if (/prepayment credits|credits are depleted|billing account/i.test(raw)) {
    return "Op4U tạm hết hạn mức dịch vụ tìm kiếm. Đây là vấn đề phía Op4U, không phải do bạn — vui lòng báo cho người quản trị.";
  }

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
