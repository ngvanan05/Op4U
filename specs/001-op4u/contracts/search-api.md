# Contract: Search API

Next.js Route Handler — `app/api/search/route.ts`

## POST /api/search

Chạy Lớp 1 (nếu cần) + Lớp 2 + Lớp 3 cho **Tầng 1 (ưu tiên Việt Nam)**. Nếu Lớp 1 xác định cần làm rõ và request không có `clarifyAnswer`, trả về câu hỏi thay vì kết quả.

### Request Body

```jsonc
{
  "age": 22,
  "province": "Hồ Chí Minh", // optional, string | null
  "description": "Học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ hoặc thực tập",
  "clarifyAnswer": null // string | "skip" | null — bắt buộc gửi kèm nếu đây là lượt gọi lại sau khi trả lời câu hỏi làm rõ
}
```

### Response — cần làm rõ thêm (200)

```jsonc
{
  "status": "needs_clarification",
  "question": {
    "text": "Bạn đang là sinh viên hay đã tốt nghiệp?",
    "options": ["Sinh viên", "Đã tốt nghiệp", "Đang đi làm", "Bỏ qua, tìm luôn"]
  }
}
```
Ràng buộc: `options` MUST luôn chứa "Bỏ qua, tìm luôn" (FR-010). Client gọi lại `POST /api/search` với cùng `age`/`province`/`description` cộng thêm `clarifyAnswer`.

### Response — kết quả (200)

```jsonc
{
  "status": "ok",
  "tier": "vn",
  "selectedGroups": ["scholarship", "career"],
  "groups": [
    {
      "groupId": "scholarship",
      "label": "🎓 Học bổng & Giáo dục",
      "opportunities": [
        {
          "id": "opp_1",
          "groupId": "scholarship",
          "tier": "vn",
          "title": "Học bổng Thạc sĩ Chính phủ Việt Nam - Đề án 89",
          "description": "Học bổng dành cho giảng viên/nghiên cứu viên trẻ...",
          "matchNote": "Đây là cơ hội có khả năng phù hợp, dựa trên thông báo tuyển sinh Bộ GD&ĐT — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ.",
          "sources": [{ "title": "Bộ Giáo dục và Đào tạo", "url": "https://..." }],
          "deadline": "Hạn chót: 30/9/2026",
          "deadlineDate": "2026-09-30",
          "requiredDocuments": ["CCCD", "Bảng điểm đại học", "Thư giới thiệu"]
        }
      ],
      "searchQueries": ["học bổng thạc sĩ chính phủ việt nam 2026"]
    }
  ],
  "totalSearchQueriesUsed": 7
}
```
Ràng buộc:
- Mọi `opportunity.sources` MUST có ít nhất 1 phần tử (đã qua citation gate).
- Mọi `opportunity.matchNote` MUST KHÔNG chứa cụm "đủ điều kiện" (FR-009) — kiểm tra được bằng test.
- `opportunity.deadline` là `string | null` — CHỈ điền nếu nguồn nêu rõ hạn nộp, không suy đoán. `opportunity.requiredDocuments` là mảng rỗng nếu nguồn không đề cập.
- `opportunity.deadlineDate` là `string | null` (ISO `YYYY-MM-DD`) — CHỈ điền khi nguồn nêu ngày cụ thể (không phải mô tả tương đối); client dùng field này để hiện nút "Thêm vào Google Calendar" (`components/AddToCalendarButton.tsx`), ẩn nút nếu `null`.
- `group.searchQueries` = câu search thật đã dùng cho nhóm đó, hiển thị cho người dùng để tăng minh bạch (không chỉ đếm số lượt).
- Nếu một `groupId` không tìm được opportunity nào có nguồn thật, `opportunities: []` cho nhóm đó (không loại bỏ cả nhóm khỏi `groups`, để UI có thể hiển thị "chưa tìm thấy cho nhóm này" — Edge Cases trong spec).

### Response — lỗi (400/500)

```jsonc
{ "status": "error", "message": "Tuổi không hợp lệ." }
```
400 cho lỗi validation input (age ngoài khoảng hợp lệ, description rỗng); 500 cho lỗi hệ thống (Gemini API lỗi toàn bộ). Lỗi ở **một nhóm chủ đề** không được làm hỏng toàn bộ response — nhóm lỗi trả `opportunities: []` kèm cờ nội bộ để UI hiển thị thông báo riêng cho nhóm đó (Edge Cases).

---

## POST /api/search/expand

Chạy Lớp 2 + Lớp 3 cho danh sách nhóm chỉ định, không chạy lại Lớp 1. Có 2 công dụng tùy `tier`:

1. **`tier: "global"`** (mặc định nếu bỏ trống) — mở rộng quốc tế, dùng lại `selectedGroups` đã có từ response Tầng 1.
2. **`tier: "vn"`** — tìm thêm 1 (hoặc nhiều) nhóm chủ đề **chưa được Lớp 1 chọn**, vẫn ưu tiên Việt Nam. Dùng khi người dùng tự bấm vào nhóm gợi ý ở mục "Nhóm khác bạn có thể xem thêm" trên trang kết quả — cho phép người dùng bù đắp trường hợp Lớp 1 chọn thiếu nhóm liên quan.

### Request Body

```jsonc
{
  "age": 22,
  "province": "Hồ Chí Minh",
  "description": "Học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ hoặc thực tập",
  "selectedGroups": ["scholarship", "career"],
  "tier": "global" // "global" (mặc định) | "vn"
}
```

### Response — kết quả (200)

Cùng shape với response Tầng 1 ở trên, nhưng `"tier"` khớp với giá trị đã gửi.

Ràng buộc:
- Khi `tier: "global"`: mọi `opportunity.tier` trong response MUST là `"global"`; client MUST hiển thị gắn nhãn (vd "Quốc tế") tách biệt khỏi kết quả Tầng 1 đã có (FR-006); nhóm không hỗ trợ Tầng 2 (`finance-policy`) bị loại khỏi `selectedGroups` trước khi gọi Lớp 2.
- Khi `tier: "vn"`: mọi nhóm trong `TOPIC_GROUP_IDS` đều hợp lệ, kể cả `finance-policy`; client nối kết quả trả về vào danh sách Tầng 1 đang hiển thị, không tạo khu vực riêng.
