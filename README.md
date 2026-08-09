# Op4U — Opportunities for You

**Kể hoàn cảnh của bạn. AI tìm thật trên mạng. Bạn nhận được cơ hội — kèm nguồn dẫn chứng thật.**

Op4U giúp người trẻ Việt Nam khám phá học bổng, việc làm/thực tập, quỹ khởi nghiệp, chương trình trao đổi, chính sách tài chính và khóa học miễn phí phù hợp với hoàn cảnh cá nhân — **ưu tiên tuyệt đối cơ hội tại Việt Nam**, có thể mở rộng xem thêm cơ hội quốc tế trong 1 lần bấm.

> Dự án dự thi **AI Riser Vietnam 2026** · Xây dựng theo phương pháp **Spec-Driven Development** ([Spec Kit](https://github.com/github/spec-kit)) · Deploy qua **Google AI Studio → Cloud Run**

---

## Vấn đề & giải pháp

Mỗi năm có hàng trăm cơ hội học bổng, việc làm, khởi nghiệp — nhưng người trẻ Việt Nam không biết bắt đầu tìm từ đâu vì thông tin phân tán, và không tự đánh giá được mình có phù hợp hay không.

Op4U giải quyết việc này bằng một pipeline AI 3 lớp: **phân tích hoàn cảnh → tìm kiếm thật trên Google Search → tổng hợp và xếp hạng** — mọi kết quả hiển thị đều phải có nguồn dẫn chứng thật, không có ngoại lệ.

## Tính năng chính

- 🇻🇳 **Việt Nam là ưu tiên chính, thế giới là mở rộng** — kết quả mặc định luôn ưu tiên cơ hội trong nước hoặc suất dành riêng cho công dân Việt Nam; cơ hội quốc tế chỉ hiện khi người dùng chủ động bấm "Xem thêm cơ hội quốc tế".
- 🔍 **Search thật, không phải data giả lập** — mỗi agent chuyên đề dùng Google Search grounding của Gemini để tự tìm kiếm và trích dẫn nguồn.
- 🛡️ **Citation Gate** — bất kỳ kết quả nào không có nguồn thật đi kèm sẽ tự động bị loại bỏ trước khi hiển thị, không bao giờ bịa thông tin.
- 🗣️ **Ngôn ngữ có trách nhiệm** — không bao giờ khẳng định "bạn đủ điều kiện"; luôn dùng "có khả năng phù hợp, dựa trên [nguồn] — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ", được đảm bảo bằng template cố định trong code (không phó mặc cho AI).
- ❓ **Hỏi lại tối đa 1 câu** — nếu hoàn cảnh chưa đủ rõ, hệ thống hỏi đúng 1 câu dạng nút chọn nhanh, luôn có lựa chọn "Bỏ qua, tìm luôn".
- 🔒 **Không tài khoản, không định danh** — không đăng nhập, không lưu CCCD/số tài khoản; chỉ dùng tuổi, tỉnh/thành (tùy chọn) và mô tả tự do trong phạm vi 1 phiên tìm kiếm.

## Kiến trúc — Pipeline agent 3 lớp

Toàn bộ "agent" là các lệnh gọi Gemini API thuần bằng TypeScript, chạy phía server — **không dùng Google ADK**, để tương thích tối đa với luồng Import from GitHub của Google AI Studio.

```
Người dùng nhập: tuổi + tỉnh/thành (tùy chọn) + mô tả tự do
        │
        ▼
┌─────────────────────────────────────────────┐
│ Lớp 1 — Điều phối (lib/agents/orchestrator.ts) │
│ gemini-flash-lite-latest · không search        │
│ → chọn 2-3/6 nhóm chủ đề liên quan nhất        │
│ → hỏi lại tối đa 1 câu nếu cần                 │
└─────────────────────────────────────────────┘
        │  Promise.all() — chạy song song, không tuần tự
        ▼
┌─────────────────────────────────────────────┐
│ Lớp 2 — Chuyên đề (lib/agents/specialist.ts)   │
│ gemini-2.5-flash · CÓ Google Search grounding  │
│ → 1 agent dùng chung cho mọi nhóm/tầng,        │
│   chỉ đổi system prompt (VN ưu tiên ↔ quốc tế) │
└─────────────────────────────────────────────┘
        │
        ▼
┌─────────────────────────────────────────────┐
│ Lớp 3 — Tổng hợp (lib/agents/aggregator.ts)    │
│ gemini-flash-lite-latest · không search        │
│ → gộp, xếp hạng theo độ tin cậy nguồn           │
│ → Citation Gate: loại bỏ kết quả không nguồn    │
│ → sinh matchNote bằng template cố định         │
└─────────────────────────────────────────────┘
        │
        ▼
Kết quả chia theo nhóm, kèm nút "Xem thêm cơ hội quốc tế"
(gọi lại Lớp 2 + 3 với tier=global, không chạy lại Lớp 1)
```

Toàn bộ đặc tả kỹ thuật đầy đủ (spec, kiến trúc, data model, API contract, task breakdown) nằm ở [`specs/001-op4u/`](./specs/001-op4u/), được xây dựng theo quy trình Spec-Driven Development của [Spec Kit](https://github.com/github/spec-kit).

## Tech stack

| Thành phần | Công nghệ |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) + React 18 + TypeScript |
| AI | [Gemini API](https://ai.google.dev/) qua `@google/genai`, dùng Google Search grounding |
| Testing | [Vitest](https://vitest.dev/) |
| State | Không database — state chỉ tồn tại trong 1 request hoặc `sessionStorage` phía trình duyệt |
| Deploy | Google AI Studio (Import from GitHub) → Cloud Run |

## Cấu trúc thư mục

```
Op4U/
├── app/
│   ├── page.tsx                    # Landing page (giới thiệu sản phẩm, CTA vào /search)
│   ├── search/page.tsx             # Màn hình nhập liệu + tìm kiếm thật
│   ├── results/page.tsx            # Màn hình kết quả (Tầng 1 + nút mở rộng Tầng 2)
│   ├── layout.tsx                  # Root layout — font, TopNav dùng chung mọi trang
│   └── api/search/
│       ├── route.ts                # POST — Tầng 1 (ưu tiên Việt Nam)
│       └── expand/route.ts         # POST — Tầng 2 (mở rộng quốc tế)
├── lib/
│   ├── agents/
│   │   ├── orchestrator.ts         # Lớp 1 — Điều phối
│   │   ├── specialist.ts           # Lớp 2 — Chuyên đề (search + grounding)
│   │   └── aggregator.ts           # Lớp 3 — Tổng hợp + Citation Gate
│   ├── citation-gate.ts            # Lọc bỏ kết quả không nguồn thật
│   ├── topic-groups.ts             # 6 nhóm chủ đề + prompt template VN/quốc tế
│   ├── topic-label.ts              # Bỏ emoji khỏi label khi hiển thị UI (không icon)
│   ├── gemini-client.ts            # Gemini SDK client dùng chung
│   ├── session-storage.ts          # Cầu nối state client-side (không lưu trữ lâu dài)
│   └── types.ts                    # Kiểu dữ liệu dùng chung
├── components/                     # TopNav, SearchForm, ClarifyQuestion, ResultGroup, ...
├── tests/unit/                     # Test cho citation-gate, orchestrator, aggregator, topic-groups
├── specs/001-op4u/                 # Spec, plan, tasks, research (Spec-Driven Development)
├── metadata.json                   # Khai báo capability cho Google AI Studio
└── .env.example
```

## Bắt đầu

### Yêu cầu

- Node.js 20+
- Một `GEMINI_API_KEY` hợp lệ, có quyền dùng Google Search grounding — lấy tại [Google AI Studio](https://aistudio.google.com/app/apikey)

### Cài đặt

```bash
npm install
cp .env.example .env.local
# điền GEMINI_API_KEY vào .env.local
npm run dev
```

Mở [http://localhost:3000](http://localhost:3000).

### Scripts

| Lệnh | Mô tả |
|---|---|
| `npm run dev` | Chạy dev server |
| `npm run build` | Build production |
| `npm start` | Chạy bản build production |
| `npm test` | Chạy unit test (Vitest) |

## Kiểm chứng tính năng

Xem [`specs/001-op4u/quickstart.md`](./specs/001-op4u/quickstart.md) để có kịch bản kiểm chứng chi tiết cho từng luồng (tìm cơ hội, câu hỏi làm rõ, mở rộng quốc tế, citation gate).

## API

Xem contract đầy đủ tại [`specs/001-op4u/contracts/search-api.md`](./specs/001-op4u/contracts/search-api.md).

- `POST /api/search` — chạy Lớp 1 (nếu cần) + Lớp 2 + Lớp 3 cho Tầng 1 (Việt Nam)
- `POST /api/search/expand` — chạy Lớp 2 + Lớp 3 cho Tầng 2 (quốc tế), tái sử dụng nhóm chủ đề đã chọn ở Tầng 1

## Triển khai

1. Push code lên GitHub (repo này).
2. Google AI Studio → **New app** → nút "+" trong ô prompt → **Import from GitHub** → dán link repo.
3. Chat vài vòng trong AI Studio để tinh chỉnh UI/UX và test lại quota thực tế.
4. Bấm **Deploy to Cloud Run**.

Chi tiết đầy đủ ở [`spec-ky-thuat-hoan-chinh-co-hoi-cua-toi.md`](./spec-ky-thuat-hoan-chinh-co-hoi-cua-toi.md) (mục 8).

## Nguyên tắc thiết kế có trách nhiệm

- **Không bịa nguồn**: mọi cơ hội hiển thị đều phải đi qua Citation Gate.
- **Không khẳng định chắc chắn**: ngôn ngữ luôn ở dạng gợi ý, khuyến khích người dùng tự kiểm chứng.
- **Không thu thập dữ liệu định danh**: không đăng nhập, không CCCD/số tài khoản, không lưu trữ lâu dài.

## License

Dự án prototype cho cuộc thi AI Riser Vietnam 2026. Chưa xác định license chính thức.
