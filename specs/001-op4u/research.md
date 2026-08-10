# Phase 0 Research: Op4U

## 1. Gemini API — Google Search grounding

**Decision**: Dùng `@google/genai` SDK chính thức, gọi `generateContent` với `config.tools: [{ googleSearch: {} }]` cho các agent Lớp 2 (chuyên đề). Model hiện tại: `gemini-flash-latest` (xem ràng buộc quan trọng bên dưới).

**Rationale**: Đây là cách chính thức để Gemini tự quyết định câu truy vấn tìm kiếm và trả về `groundingMetadata` (gồm `groundingChunks` chứa nguồn/link, `groundingSupports` map đoạn văn bản → nguồn backing, `webSearchQueries` liệt kê câu đã search). Không cần tự viết chuỗi tìm kiếm hay tích hợp search engine riêng — đúng theo mục 5 tài liệu tham khảo.

**Alternatives considered**: Tự gọi Google Custom Search API rồi feed kết quả vào prompt — bị loại vì phức tạp hơn, phải tự quản lý 2 API key, và mất khả năng Gemini tự quyết định nhiều lượt search trong 1 câu trả lời.

### ⚠️ Ràng buộc phát hiện sau khi build (cập nhật 10/08/2026)

Quyết định ban đầu ghi model là `gemini-2.5-flash`. Điều này **không còn đúng** — và quan trọng hơn, hoá ra **model không thể chọn độc lập với API key**:

| Loại tài khoản | Model chạy được Search grounding | Hạn mức |
|---|---|---|
| Free tier, project cũ | Gemini 2.x | 1.500 lượt/tháng |
| Free tier, project mới | **Không có** | — |
| Đã bật billing | Gemini 3.x | 5.000 lượt/tháng miễn phí |

Với project mới trên free tier, cả hai họ model đều bị chặn nhưng theo hai kiểu khác nhau, rất dễ chẩn đoán nhầm thành lỗi code:
- **Gemini 2.x** → `404 "no longer available to new users"` (Google khai tử với tài khoản mới)
- **Gemini 3.x** → `429 RESOURCE_EXHAUSTED` **chỉ khi bật search** (hạn mức Search grounding = 0). Cùng model đó gọi *không* bật search vẫn chạy bình thường — đây là dấu hiệu phân biệt rõ nhất.

**Hệ quả với spec**: giả định ngầm của toàn bộ dự án — "Search grounding luôn khả dụng" — chỉ đúng khi tài khoản đã bật billing hoặc dùng project cũ. Không có giải pháp nào ở tầng code; đổi model chỉ đổi kiểu lỗi gặp phải.

Bảng đối chiếu đầy đủ + cách chẩn đoán: `README.md`, mục "API key và model phải khớp nhau".

## 2. Kiến trúc 3 lớp — không dùng Google ADK

**Decision**: Cài `lib/agents/orchestrator.ts`, `specialist.ts`, `aggregator.ts` là các hàm TypeScript thuần gọi Gemini API trực tiếp qua `gemini-client.ts` dùng chung — không có framework agent nào ở giữa.

**Rationale**: Yêu cầu bắt buộc từ tài liệu tham khảo (mục 4) để tương thích luồng AI Studio — ADK không nằm trong stack mặc định mà AI Studio "Import from GitHub" tối ưu.

**Alternatives considered**: Google ADK (Agent Development Kit) — loại bỏ theo yêu cầu rõ ràng của người dùng.

## 3. Song song hóa Lớp 2

**Decision**: Dùng `Promise.all()` trong `app/api/search/route.ts` để gọi đồng thời `specialist.ts` cho từng nhóm chủ đề đã chọn (2-3 lời gọi song song ở Tầng 1).

**Rationale**: Bắt buộc theo spec (US1, FR-002, FR-003) và tài liệu tham khảo — chạy tuần tự sẽ cộng dồn độ trễ, vi phạm SC-001 (dưới 30 giây).

**Alternatives considered**: Queue/worker riêng — quá phức tạp cho quy mô demo/hackathon (Scale/Scope trong Technical Context).

## 4. Citation Gate

**Decision**: `lib/citation-gate.ts` nhận response thô của mỗi agent chuyên đề, chỉ giữ lại các "cơ hội" (đơn vị được Lớp 3 trích xuất) có ít nhất 1 nguồn tương ứng trong `groundingMetadata.groundingChunks`/`groundingSupports`; loại bỏ hoàn toàn phần không có backing.

**Rationale**: FR-007, FR-008, SC-002 — bắt buộc 100% kết quả hiển thị có nguồn thật, không được bịa.

**Alternatives considered**: Hiển thị kèm cảnh báo "chưa xác minh" thay vì loại bỏ — bị loại vì spec quy định rõ "loại bỏ khỏi kết quả hiển thị", không phải hiển thị mù mờ.

## 5. Cơ chế 2 tầng (VN ưu tiên / quốc tế mở rộng)

**Decision**: Một hàm `specialist.ts` duy nhất nhận tham số `tier: 'vn' | 'global'`, chỉ đổi đoạn system prompt tương ứng (mẫu trong `topic-groups.ts`), không viết 2 agent riêng.

**Rationale**: Yêu cầu tường minh trong tài liệu tham khảo (mục 2) — "dùng CÙNG 1 agent chuyên đề cho mỗi nhóm, chỉ đổi 1 đoạn system prompt".

**Alternatives considered**: Tách hẳn `specialist-vn.ts` và `specialist-global.ts` — bị loại vì trùng lặp code không cần thiết, khó bảo trì đồng bộ prompt.

## 6. State management — không database

**Decision**: State (hồ sơ tìm kiếm + kết quả Tầng 1/Tầng 2) chỉ tồn tại trong React state phía client (kết quả trả về từ API route) trong 1 phiên duyệt web; API route là stateless, không lưu gì giữa các request.

**Rationale**: FR-012, FR-013 — không có login/tài khoản, không lưu định danh cá nhân; spec Assumptions xác nhận không cần lưu trữ lâu dài.

**Alternatives considered**: Session cookie phía server để cache kết quả Tầng 1 khi mở rộng Tầng 2 — cân nhắc nhưng không bắt buộc; client có thể tự gửi lại ngữ cảnh (nhóm đã chọn + hồ sơ) khi gọi API mở rộng Tầng 2, đơn giản hơn và tránh phải quản lý session.

## 7. Testing

**Decision**: Vitest cho unit test các hàm thuần trong `lib/agents/*` và `lib/citation-gate.ts`, dùng response Gemini giả lập (mock) cố định để test logic lọc/gộp/xếp hạng mà không tốn quota API thật trong CI.

**Rationale**: Testing kiến trúc agent phụ thuộc API thật khó lặp lại và tốn quota (rủi ro đã ghi trong tài liệu tham khảo mục 11); mock ở lớp logic thuần giúp test nhanh, ổn định.

**Alternatives considered**: Test tích hợp gọi Gemini thật trong CI — bị loại vì tốn quota, không ổn định, phù hợp hơn cho kiểm thử thủ công theo `quickstart.md`.

## Outstanding NEEDS CLARIFICATION

Không còn mục nào — Technical Context đã được điền đầy đủ dựa trên tài liệu tham khảo kỹ thuật gốc và spec đã chốt.
