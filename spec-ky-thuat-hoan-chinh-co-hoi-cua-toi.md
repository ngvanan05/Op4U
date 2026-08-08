# SPEC KỸ THUẬT HOÀN CHỈNH — SẴN SÀNG BUILD
## Op4U (Opportunities for You) — Dự án nộp AI Riser Vietnam 2026

> Tài liệu này tổng hợp TOÀN BỘ quyết định đã chốt qua quá trình thảo luận. Đưa thẳng file này cho Claude Code để bắt đầu viết code.

---

## 1. TỔNG QUAN SẢN PHẨM

**Tên:** Op4U (Opportunities for You)

**Một câu mô tả:** Kể hoàn cảnh của bạn → AI search thật trên mạng và trả về những cơ hội (học bổng, nghề nghiệp, khởi nghiệp, trao đổi) phù hợp — **ưu tiên cơ hội tại Việt Nam**, có thể mở rộng xem thêm cơ hội quốc tế — kèm nguồn dẫn chứng thật cho từng kết quả.

**Vấn đề giải quyết:** Người trẻ Việt Nam không biết mình có những cơ hội gì (học bổng, nghề nghiệp, khởi nghiệp...) vì thông tin phân tán, không tự đánh giá được mình phù hợp hay không.

---

## 2. QUY TẮC VÀNG: VIỆT NAM LÀ ƯU TIÊN CHÍNH, THẾ GIỚI LÀ MỞ RỘNG

**Đây là chỉ tiêu quan trọng nhất Claude Code cần tuân thủ xuyên suốt toàn bộ hệ thống — không được lẫn lộn:**

| | Tầng 1 — MẶC ĐỊNH (luôn chạy) | Tầng 2 — TÙY CHỌN (chỉ chạy khi người dùng bấm nút) |
|---|---|---|
| Phạm vi | Cơ hội tại Việt Nam, hoặc suất dành riêng cho công dân VN trong chương trình quốc tế | Cơ hội quốc tế mở cho mọi quốc tịch |
| Khi nào chạy | Ngay khi người dùng bấm "Tìm cơ hội" | Chỉ khi bấm nút "Xem thêm cơ hội quốc tế" ở màn hình kết quả |
| Hiển thị | Luôn là danh sách đầu tiên người dùng thấy | Load thêm, gắn nhãn rõ "🌍 Quốc tế" để phân biệt |

**Cách thực hiện trong code:** dùng CÙNG 1 agent chuyên đề cho mỗi nhóm, chỉ đổi 1 đoạn trong system prompt giữa 2 lần gọi (không viết 2 agent riêng biệt):

```
// Ví dụ Agent Học bổng — Tầng 1
systemPrompt = `Bạn là chuyên gia tìm học bổng. Người dùng: {tuổi}, {tỉnh/thành nếu có}, {mô tả tự do}.
Hãy tìm học bổng ƯU TIÊN tại Việt Nam hoặc dành riêng cho công dân Việt Nam.
Tìm bằng cả từ khóa tiếng Việt lẫn tiếng Anh nếu cần.
Chỉ liệt kê thông tin có nguồn thật tìm được — không bịa.`

// Cùng agent, Tầng 2 — chỉ đổi 1 dòng
systemPrompt = `... Hãy tìm học bổng TOÀN CẦU, không giới hạn quốc tịch Việt Nam. ...`
```

---

## 3. PHẠM VI NỘI DUNG — 6 NHÓM CHỦ ĐỀ (MENU)

| Mã | Nhóm | Ưu tiên VN (Tầng 1) | Mở rộng (Tầng 2) |
|---|---|---|---|
| A | Học bổng & Giáo dục | Học bổng trong nước, suất VN trong chương trình quốc tế | Học bổng toàn cầu (Fulbright, Chevening, DAAD, MEXT...) |
| B | Nghề nghiệp & Thực tập | Cơ hội tại VN, chương trình quốc tế có tuyển người Việt | Cơ hội quốc tế nói chung |
| C | Khởi nghiệp & Tài trợ | Quỹ/chương trình tại VN (theo tỉnh/thành nếu có) | Quỹ/accelerator quốc tế |
| D | Trao đổi thanh niên/Lãnh đạo trẻ | Suất dành công dân VN (YSEALI, ASEAN...) | Chương trình mở toàn cầu |
| E | Chính sách tài chính trong nước | 100% Việt Nam (theo tỉnh/thành) — **cần citation gate chặt nhất trong 6 nhóm** | Không áp dụng |
| F | Khóa học/Chứng chỉ miễn phí | Khóa học tiếng Việt/tổ chức tại VN | MOOC quốc tế mở |

**Lưu ý quan trọng cho Claude Code:** đây là "menu" khái niệm agent cần hiểu — KHÔNG search cả 6 nhóm mỗi lần hỏi. Xem cơ chế chọn lọc ở Mục 4.

---

## 4. KIẾN TRÚC AGENT — 3 LỚP

```
NGƯỜI DÙNG nhập: tuổi (bắt buộc) + tỉnh/thành (tùy chọn) + mô tả tự do
        ↓
[LỚP 1 — Agent Điều phối]
   1 lệnh gọi Gemini, KHÔNG bật search
   - Đọc input → chọn 2-3 nhóm liên quan nhất trong 6 nhóm (Mục 3)
   - Nếu thiếu thông tin quan trọng (VD: đang học hay đã tốt nghiệp)
     → hỏi lại ĐÚNG 1 câu, dạng nút chọn nhanh + LUÔN có nút "Bỏ qua, tìm luôn"
        ↓
[LỚP 2 — Agent chuyên đề — CHẠY SONG SONG]
   Chỉ chạy đúng 2-3 agent đã được Lớp 1 chọn (không phải cả 6)
   Mỗi agent: 1 lệnh gọi Gemini CÓ BẬT Google Search grounding
   Chạy Tầng 1 (VN) trước — xem Mục 2
   BẮT BUỘC dùng Promise.all() (JS/TS) hoặc asyncio.gather() (Python)
   — KHÔNG được chạy tuần tự, sẽ khiến thời gian chờ cộng dồn rất lâu
        ↓
[LỚP 3 — Agent Tổng hợp]
   1 lệnh gọi Gemini, KHÔNG bật search
   - Gộp kết quả các nhóm, xếp theo mức độ phù hợp
   - Giữ nguyên nguồn trích dẫn của từng mục
        ↓
KẾT QUẢ hiển thị, chia theo nhóm, kèm nút "Xem thêm cơ hội quốc tế" (kích hoạt Tầng 2)
```

**KHÔNG dùng Google ADK.** Toàn bộ "agent" ở đây là các lệnh gọi Gemini API bình thường (khác nhau ở system prompt), viết bằng code JS/TS/Python thuần. Đây là lựa chọn bắt buộc để tương thích với luồng AI Studio (xem Mục 6).

**Model đề xuất:** Agent Điều phối + Agent Tổng hợp dùng `gemini-flash-lite-latest` (nhẹ, không cần search, đủ nhanh). Agent chuyên đề dùng `gemini-2.5-flash` hoặc bản mới hơn có sẵn trong AI Studio lúc build (cần chất lượng reasoning tốt hơn cho việc search + lọc nguồn).

---

## 5. CƠ CHẾ SEARCH & CITATION GATE — HIỂU ĐÚNG TRƯỚC KHI CODE

**Quan trọng — Gemini tự quyết định câu search, không phải code tự viết chuỗi tìm kiếm.** Chỉ đưa ngữ cảnh + chỉ dẫn trong system prompt (Mục 2), Gemini tự nghĩ câu search phù hợp, có thể tự search nhiều lần trong 1 lượt trả lời.

Response trả về kèm **grounding metadata** — dữ liệu có cấu trúc gồm:
- Các câu truy vấn đã search (có thể hiển thị cho người dùng xem — tăng minh bạch, xem Mục 7)
- Danh sách nguồn/link thật đã dùng
- Đoạn nào trong câu trả lời được "backing" bởi nguồn nào

**Citation Gate (bắt buộc, không được bỏ qua khi code):**
```
Với mỗi cơ hội trong kết quả:
  NẾU có nguồn thật trong grounding metadata đi kèm → giữ lại, hiển thị kèm link
  NẾU KHÔNG có nguồn → loại bỏ khỏi kết quả hiển thị (không hiển thị "mù mờ")
```

**Ngôn ngữ bắt buộc khi hiển thị kết quả:** KHÔNG BAO GIỜ viết "Bạn ĐỦ điều kiện". Luôn dùng: *"Đây là cơ hội có khả năng phù hợp, dựa trên [nguồn] — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ."*

**Lưu ý về quota — thành thật, không giả định cố định:** vì 1 agent có thể tự chạy nhiều câu search bên trong (grounding tự động), số lượt search thực tế mỗi câu hỏi người dùng có thể CAO HƠN con số "2-3" đã tính đơn giản. Gemini trả về số liệu search đã dùng trong response — **log lại số liệu thật khi test, đừng chỉ tin ước tính lý thuyết.** Cân nhắc bật billing cho project GCP nếu free tier quá hạn chế khi test thực tế (free tier Search grounding hay thay đổi — kiểm tra trực tiếp trong tài liệu AI Studio lúc build).

---

## 6. YÊU CẦU KỸ THUẬT — BẮT BUỘC ĐỂ TƯƠNG THÍCH GOOGLE AI STUDIO

1. **Mọi lệnh gọi Gemini API phải chạy phía server** (API route/backend), TUYỆT ĐỐI không gọi trực tiếp từ JavaScript chạy trên trình duyệt — AI Studio cấu hình API key là biến bí mật phía server.
2. **Dùng đúng stack mặc định AI Studio:** Next.js/React cho frontend. Tránh stack lạ vì tính năng "Import from GitHub" tối ưu cho Next.js/React/Python.
3. File `metadata.json` ở gốc project nên khai báo khả năng dùng Gemini phía server (tương tự thuộc tính `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API`).
4. Tách module tính toán/logic (Lớp 1-2-3) thành file riêng rõ ràng (VD: `lib/agents/orchestrator.ts`, `lib/agents/specialist.ts`, `lib/agents/aggregator.ts`) — dễ chỉnh sửa qua chat trong AI Studio sau khi import.
5. **Không đặt thông tin định danh nào của người dùng** (CCCD, số tài khoản...) vào bất kỳ đâu trong code hoặc schema dữ liệu — chỉ tuổi, tỉnh/thành (tùy chọn), mô tả tự do. Không có tính năng đăng nhập/tài khoản.

---

## 7. GIAO DIỆN & LUỒNG UX

### Màn hình nhập liệu
```
┌─────────────────────────────────────┐
│  Tuổi: [___]           ← bắt buộc    │
│  Tỉnh/thành: [___]     ← tùy chọn    │
│                                       │
│  Kể về bạn — đang học/làm gì,        │
│  đang tìm cơ hội gì?                 │
│  ┌─────────────────────────────────┐ │
│  │ VD: Học CNTT, đã tốt nghiệp,     │ │
│  │ muốn tìm học bổng thạc sĩ hoặc   │ │
│  │ cơ hội thực tập                  │ │
│  └─────────────────────────────────┘ │
│         [ Tìm cơ hội ]               │
└─────────────────────────────────────┘
```
KHÔNG có trường "trường đại học" — đã loại bỏ có chủ đích (xem lý do: ngành học đã đủ, tên trường không tạo giá trị tìm kiếm mới).

### Nếu Agent Điều phối cần hỏi thêm (tối đa 1 câu)
```
🤖 Bạn đang là sinh viên hay đã tốt nghiệp?
   [ Sinh viên ]  [ Đã tốt nghiệp ]  [ Đang đi làm ]  [ Bỏ qua, tìm luôn ]
```
Nút "Bỏ qua" BẮT BUỘC phải có — không khóa cứng người dùng.

### Trong lúc search (vài giây)
Hiển thị tiến trình theo đúng tên nhóm đã chọn (không phải màn hình trắng):
```
🔍 Đang tìm học bổng phù hợp...
🔍 Đang tìm cơ hội nghề nghiệp...
```

### Màn hình kết quả
- Chia theo từng nhóm đã search (VD: "🎓 Học bổng", "💼 Nghề nghiệp")
- Mỗi kết quả: tên, mô tả ngắn, mức độ phù hợp (ngôn ngữ mềm — xem Mục 5), **link nguồn thật**
- Nút nổi bật: **"🌍 Xem thêm cơ hội quốc tế"** — kích hoạt Tầng 2 cho đúng các nhóm đã search
- (Tùy chọn, nếu còn thời gian) nút "Thêm vào Google Calendar" nếu phát hiện deadline trong nguồn

---

## 8. QUY TRÌNH BUILD & DEPLOY

```
Bước 1  Claude Code viết toàn bộ app theo spec này
        (Next.js + 3 lớp agent + Search grounding + Citation Gate)
Bước 2  Test kỹ cục bộ: log số lượt search thực tế, test citation gate
        có lọc đúng không, test Tầng 1/Tầng 2 hoạt động đúng
Bước 3  Đẩy code lên GitHub
Bước 4  AI Studio → "New app" → nút "+" trong ô prompt
        → "Import from GitHub" → dán link repo
Bước 5  KHÔNG deploy ngay — chat vài vòng trong AI Studio để:
        - Tinh chỉnh UI/UX
        - Sửa lỗi phát sinh do bước transform
        - Test lại quota thực tế trong môi trường AI Studio
        - (Nếu còn thời gian) thêm tích hợp Google Calendar
Bước 6  Deploy to Cloud Run (nút hình tên lửa)
Bước 7  Gửi link cho vài người quen (đa dạng ngành/độ tuổi) dùng thử thật
        → thu thập phản hồi + số liệu thực tế dùng cho Form Hoàn thành
```

---

## 9. YÊU CẦU NỘP BÀI AI RISER — KHÔNG ĐƯỢC THIẾU

**Hạn chót: 30/08/2026**

Form Hoàn thành cần đủ:
- [ ] **AI Studio Link** — link project trong AI Studio (bắt buộc)
- [ ] **Demo Video** — YouTube, chế độ Công khai (bắt buộc)
- [ ] **Bài đăng LinkedIn** — chia sẻ video + hành trình làm dự án (bắt buộc)
- [ ] Link Cloud Run đã deploy — không bắt buộc nhưng **cho +10 điểm thưởng**

**Chỉ nộp form mới được xét bảng xếp hạng** — làm xong app mà quên nộp form thì không tính.

### Chiến lược tối đa hóa điểm theo đúng tiêu chí đã chấm trước đó:
- Sáng tạo/Khả thi/Tác động (100đ): đã tối ưu qua kiến trúc VN-ưu tiên, phạm vi rõ ràng
- Tích hợp Google (+10): Gemini (nhiều lệnh gọi vai trò khác nhau) + Search grounding + Google Calendar (nếu kịp) — càng dùng sâu càng có lợi
- Triển khai thực tế (+10): Cloud Run link
- **Bằng chứng người dùng thật (yếu tố quyết định vào Hạng Vàng):** thu thập số liệu/feedback thật từ Bước 7 ở Mục 8, đính kèm vào Form Hoàn thành

---

## 10. CHIẾN LƯỢC QUAY VIDEO DEMO

Vì kiến trúc search-sống có nhiều điểm "trông thật" hơn 1 app tĩnh — nên tận dụng khi quay:

1. **Mở đầu bằng vấn đề thật** (1 câu, giống Phần 1 file "Báo cáo idea" trước đó): *"Mỗi năm có hàng trăm cơ hội học bổng, việc làm, khởi nghiệp — nhưng người trẻ Việt Nam không biết bắt đầu tìm từ đâu."*
2. **Demo trực tiếp, không cắt dựng giả**: nhập 1 hồ sơ thật (VD: tuổi + mô tả) → cho xem rõ đoạn "🔍 Đang tìm..." (chứng minh đây là search sống, không phải data giả lập)
3. **Nhấn mạnh nguồn thật**: bấm vào 1 kết quả, cho xem link nguồn — đây là điểm khác biệt lớn nhất so với chatbot thông thường
4. **Bấm nút "Xem thêm cơ hội quốc tế"** — cho giám khảo thấy rõ tư duy 2 tầng VN-ưu tiên/quốc tế-mở rộng, đây là điểm sáng tạo riêng của sản phẩm
5. Kết thúc bằng số liệu người dùng thật đã thu thập được (nếu có)

---

## 11. RỦI RO & LƯU Ý CUỐI CÙNG

| Rủi ro | Mức độ | Cách xử lý |
|---|---|---|
| Cạn quota Search grounding lúc demo/nhiều người test | Cao nhất | Test kỹ số liệu thật trước hạn nộp; cân nhắc bật billing nếu free tier không đủ |
| AI bịa nguồn | Cao nếu bỏ qua Citation Gate | Bắt buộc implement đúng Mục 5, test kỹ trước khi coi là xong |
| Chạy agent tuần tự thay vì song song | Trung bình | Dặn rõ Claude Code dùng `Promise.all()`/`asyncio.gather()` — đã ghi rõ ở Mục 4 |
| Nhóm E (chính sách tài chính VN) dễ sai nhất | Trung bình-cao | Test riêng kỹ hơn các nhóm khác, hoặc tạm bỏ nếu không đủ thời gian |
| Tính năng Import from GitHub còn mới | Thấp-trung bình | Test import sớm, đừng để sát ngày 30/8 |
| Quên nộp Form Hoàn thành | Nghiêm trọng nếu quên | Đặt lịch nhắc riêng, không tính là "xong" nếu chưa nộp form |

---

*Đây là bản spec cuối cùng, đầy đủ nhất — sẵn sàng đưa cho Claude Code. Mọi quyết định trong đây đã qua thảo luận và chốt qua nhiều vòng, không cần thảo luận lại trừ khi phát sinh vấn đề mới trong lúc build.*
