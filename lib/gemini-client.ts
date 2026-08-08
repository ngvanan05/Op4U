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

/** Model dùng cho Lớp 2 (Chuyên đề) — cần reasoning tốt hơn để search + lọc nguồn. */
export const SPECIALIST_MODEL = "gemini-2.5-flash";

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
