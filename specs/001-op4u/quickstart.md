# Quickstart: Op4U

Hướng dẫn chạy và kiểm chứng feature `001-op4u` sau khi implement xong (`/speckit-implement`).

## Prerequisites

- Node.js 20+
- Một `GEMINI_API_KEY` hợp lệ có quyền dùng Google Search grounding (Google AI Studio → Get API Key)
- Đã chạy `npm install` trong `Op4U/`

## Setup

```bash
cd Op4U
cp .env.example .env.local   # rồi điền GEMINI_API_KEY=...
npm install
npm run dev
```

Mở `http://localhost:3000`.

## Kịch bản kiểm chứng — User Story 1 (P1, bắt buộc)

1. Nhập tuổi `23`, tỉnh/thành để trống, mô tả: *"Mình học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ hoặc cơ hội thực tập"*.
2. Bấm "Tìm cơ hội".
3. **Kỳ vọng**:
   - Thấy tiến trình hiển thị theo tên nhóm (vd "🔍 Đang tìm học bổng phù hợp...", "🔍 Đang tìm cơ hội nghề nghiệp...") — không phải màn hình trắng.
   - Trong vòng ~30 giây, thấy kết quả chia theo nhóm.
   - Mỗi kết quả có link nguồn thật, bấm vào mở được trang thật.
   - Không có kết quả nào ghi "bạn đủ điều kiện" — chỉ có dạng "có khả năng phù hợp, dựa trên [nguồn]...".
4. Mở tab Network/log server, kiểm tra `totalSearchQueriesUsed` trong response — ghi lại số liệu thật (mục 5 tài liệu tham khảo: đừng chỉ tin ước tính lý thuyết).

## Kịch bản kiểm chứng — User Story 2 (P2, câu hỏi làm rõ)

1. Nhập tuổi `21`, mô tả cố tình mơ hồ: *"mình muốn tìm học bổng"* (không nói rõ đang học hay đã tốt nghiệp).
2. **Kỳ vọng**: hệ thống hỏi lại đúng 1 câu dạng nút chọn (vd "Bạn đang là sinh viên hay đã tốt nghiệp?"), có nút "Bỏ qua, tìm luôn".
3. Bấm "Bỏ qua, tìm luôn" → xác nhận vẫn nhận được kết quả tìm kiếm, không bị chặn.

## Kịch bản kiểm chứng — User Story 3 (P2, mở rộng quốc tế)

1. Từ kết quả Tầng 1 đã có (kịch bản US1), bấm "🌍 Xem thêm cơ hội quốc tế".
2. **Kỳ vọng**: danh sách mới xuất hiện, gắn nhãn rõ "🌍 Quốc tế", không lẫn với danh sách Tầng 1 phía trên.
3. Bấm nút này lần thứ 2 liên tiếp trong lúc đang tải → xác nhận không gọi API trùng lặp (nút bị disable hoặc request bị chặn).

## Kiểm chứng Citation Gate

1. (Trong lúc dev) tạm thời mock `specialist.ts` trả về 1 opportunity có `sources: []`.
2. Gọi lại `/api/search`.
3. **Kỳ vọng**: opportunity đó KHÔNG xuất hiện trong response cuối cùng (đã bị lọc bởi `lib/citation-gate.ts`).

## Unit tests

```bash
npm run test
```

Kỳ vọng pass: `tests/unit/citation-gate.test.ts`, `tests/unit/orchestrator.test.ts`, `tests/unit/aggregator.test.ts`.

## Kiểm tra không lưu định danh cá nhân

Grep toàn bộ code để xác nhận không có field nào liên quan CCCD/số tài khoản/email/số điện thoại được lưu trữ hoặc log:

```bash
grep -rniE "cccd|can.cuoc|so.tai.khoan|passport" app/ lib/ components/
```

Kỳ vọng: không có kết quả nào (ngoài chính file quickstart này).
