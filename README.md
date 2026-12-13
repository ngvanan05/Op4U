<div align="center">

# Op4U
### Opportunities for You

**Kể hoàn cảnh của bạn. AI tìm thật trên mạng. Bạn nhận cơ hội — kèm nguồn dẫn chứng thật.**

[**Dùng thử Op4U trên Vercel**](https://op4u.vercel.app/)

[![Next.js](https://img.shields.io/badge/Next.js-14-000000?logo=next.js&logoColor=white)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-3-38B2AC?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Gemini API](https://img.shields.io/badge/Gemini_API-Search_Grounding-4285F4?logo=googlegemini&logoColor=white)](https://ai.google.dev/)
[![Tests](https://img.shields.io/badge/tests-47_passing-brightgreen)](./tests/unit)
[![AI Riser Vietnam 2026](https://img.shields.io/badge/AI_Riser-Vietnam_2026-FF6B35)](https://www.airiservietnam.com/)

</div>

---

Op4U giúp người trẻ Việt Nam khám phá **học bổng, việc làm & thực tập, quỹ khởi nghiệp, chương trình trao đổi, chính sách tài chính, và khóa học miễn phí** phù hợp với hoàn cảnh cá nhân của mình — **ưu tiên tuyệt đối cơ hội tại Việt Nam**, mở rộng xem thêm cơ hội quốc tế chỉ trong một lần bấm.

Không dữ liệu giả lập. Không AI bịa đặt. Mỗi kết quả hiển thị đều được tìm thấy thật trên Google Search và đi kèm nguồn dẫn chứng để bạn tự kiểm chứng.

## Mục lục

- [Vấn đề & giải pháp](#vấn-đề--giải-pháp)
- [Tính năng chính](#tính-năng-chính)
- [Kiến trúc](#kiến-trúc--pipeline-agent-3-lớp)
- [Tech stack](#tech-stack)
- [Cấu trúc thư mục](#cấu-trúc-thư-mục)
- [Bắt đầu](#bắt-đầu)
- [API](#api)
- [Kiểm thử](#kiểm-thử)
- [Triển khai](#triển-khai)
- [Nguyên tắc thiết kế có trách nhiệm](#nguyên-tắc-thiết-kế-có-trách-nhiệm)
- [Trạng thái dự án](#trạng-thái-dự-án)
- [License](#license)

---

## Vấn đề & giải pháp

> Mỗi năm có hàng trăm cơ hội học bổng, việc làm, khởi nghiệp — nhưng người trẻ Việt Nam không biết bắt đầu tìm từ đâu, vì thông tin phân tán và không tự đánh giá được mình có phù hợp hay không.

Op4U giải quyết vấn đề đó bằng một pipeline AI 3 lớp: **phân tích hoàn cảnh → tìm kiếm thật trên Google Search → tổng hợp và xếp hạng.** Mọi kết quả hiển thị đều phải có nguồn dẫn chứng thật — không có ngoại lệ.

## Tính năng chính

| | |
|---|---|
| **🇻🇳 Việt Nam là ưu tiên chính, thế giới là mở rộng** | Kết quả mặc định luôn ưu tiên cơ hội trong nước hoặc suất dành riêng cho công dân Việt Nam. Cơ hội quốc tế chỉ hiện khi người dùng chủ động bấm "Xem thêm cơ hội quốc tế". |
| **🔍 Search thật, không data giả lập** | Mỗi agent chuyên đề dùng Google Search grounding của Gemini để tự tìm kiếm và trích dẫn nguồn thật theo thời gian thực. |
| **🛡️ Citation Gate** | Bất kỳ kết quả nào không có nguồn thật đi kèm sẽ tự động bị loại bỏ trước khi hiển thị — không bao giờ bịa thông tin. |
| **🗣️ Ngôn ngữ có trách nhiệm** | Không bao giờ khẳng định "bạn đủ điều kiện" — luôn dùng "có khả năng phù hợp, dựa trên [nguồn]...", được ép buộc bằng template cố định trong code, không phó mặc cho AI. |
| **❓ Hỏi lại tối đa 1 câu** | Nếu hoàn cảnh chưa đủ rõ, hệ thống hỏi đúng 1 câu dạng nút chọn nhanh, luôn có lựa chọn "Bỏ qua, tìm luôn". |
| **🔓 Tự chọn tìm thêm nhóm** | Lớp 1 chỉ tự động chọn 2-3/6 nhóm chủ đề (tiết kiệm quota); các nhóm còn lại hiện thành nút ở trang kết quả để người dùng tự bấm tìm thêm nếu muốn — không phụ thuộc hoàn toàn vào lựa chọn của AI. |
| **📎 Deadline & giấy tờ cần chuẩn bị** | Nếu nguồn có nêu hạn nộp hoặc giấy tờ cần thiết, hệ thống trích xuất và hiển thị kèm — không suy đoán khi nguồn không đề cập. |
| **📅 Thêm vào Google Calendar** | Nếu nguồn nêu ngày hạn nộp cụ thể, hiện nút thêm sự kiện vào Google Calendar (không cần đăng nhập/OAuth phía Op4U — mở link `calendar.google.com/render`, người dùng tự lưu bằng tài khoản của họ). |
| **🔎 Minh bạch câu search thật** | Người dùng có thể xem chính xác câu search AI đã dùng cho mỗi nhóm chủ đề, không chỉ đếm số lượt. |
| **🔒 Không tài khoản, không định danh** | Không đăng nhập, không lưu CCCD/số tài khoản. Chỉ dùng tuổi, tỉnh/thành (tùy chọn) và mô tả tự do, trong phạm vi một phiên tìm kiếm. |

## Kiến trúc — Pipeline agent 3 lớp

Toàn bộ "agent" là các lệnh gọi Gemini API thuần bằng TypeScript, chạy phía server — **không dùng Google ADK** — để tương thích tối đa với luồng Import from GitHub của Google AI Studio.

```text
Người dùng nhập: tuổi + tỉnh/thành (tùy chọn) + mô tả tự do
        │
        ▼
┌───────────────────────────────────────────────┐
│ Lớp 1 — Điều phối  (lib/agents/orchestrator.ts)│
│ gemini-flash-lite-latest · không search        │
│ → chọn 2-3/6 nhóm chủ đề liên quan nhất        │
│ → hỏi lại tối đa 1 câu nếu cần                 │
└───────────────────────────────────────────────┘
        │  Promise.all() — chạy song song, không tuần tự
        ▼
┌───────────────────────────────────────────────┐
│ Lớp 2 — Chuyên đề  (lib/agents/specialist.ts)  │
│ gemini-2.5-flash · CÓ Google Search grounding  │
│ → 1 agent dùng chung cho mọi nhóm/tầng,        │
│   chỉ đổi system prompt (VN ưu tiên ↔ quốc tế) │
└───────────────────────────────────────────────┘
        │
        ▼
┌───────────────────────────────────────────────┐
│ Lớp 3 — Tổng hợp  (lib/agents/aggregator.ts)   │
│ gemini-flash-lite-latest · không search        │
│ → gộp, xếp hạng theo độ tin cậy nguồn          │
│ → Citation Gate: loại bỏ kết quả không nguồn   │
│ → sinh matchNote bằng template cố định         │
└───────────────────────────────────────────────┘
        │
        ▼
Kết quả chia theo nhóm, kèm nút "Xem thêm cơ hội quốc tế"
(gọi lại Lớp 2 + 3 với tier=global, không chạy lại Lớp 1)
```

Đặc tả kỹ thuật đầy đủ (spec, kiến trúc, data model, API contract, task breakdown) nằm ở [`specs/001-op4u/`](./specs/001-op4u/), xây dựng theo quy trình **Spec-Driven Development** của [GitHub Spec Kit](https://github.com/github/spec-kit).

## Tech stack

| Layer | Công nghệ |
|---|---|
| Framework | [Next.js 14](https://nextjs.org/) (App Router) + React 18 + TypeScript |
| Styling | [Tailwind CSS](https://tailwindcss.com/) + [Newsreader](https://fonts.google.com/specimen/Newsreader)/[Inter](https://fonts.google.com/specimen/Inter) (Fontsource) |
| AI | [Gemini API](https://ai.google.dev/) qua `@google/genai`, Google Search grounding |
| Testing | [Vitest](https://vitest.dev/) — 47 unit test |
| State | Không database — state chỉ tồn tại trong 1 request hoặc `sessionStorage` phía trình duyệt |
| Deploy | Vercel hoặc Google AI Studio → Cloud Run |

## Cấu trúc thư mục

```text
Op4U/
├── app/
│   ├── page.tsx                    # Landing page — giới thiệu sản phẩm, CTA vào /search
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
│   ├── topic-label.ts              # Bỏ icon khỏi label khi hiển thị UI
│   ├── gemini-client.ts            # Gemini SDK client dùng chung
│   ├── google-calendar.ts          # Build link "Thêm vào Google Calendar" (không OAuth)
│   ├── session-storage.ts          # Cầu nối state client-side (không lưu trữ lâu dài)
│   └── types.ts                    # Kiểu dữ liệu dùng chung
├── components/                     # TopNav, SearchForm, ClarifyQuestion, ResultGroup, ...
├── tests/unit/                     # citation-gate, orchestrator, aggregator, topic-groups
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
git clone https://github.com/ngvanan05/Op4U.git
cd Op4U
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

### ⚠️ API key và model phải khớp nhau

Đây là chỗ dễ vấp nhất khi chạy Op4U. **Không phải key nào cũng chạy được với bất kỳ model nào** — Google giới hạn Search grounding (tính năng lõi của Op4U) theo cả model lẫn loại tài khoản:

| Loại tài khoản | Model dùng được cho Search grounding | `SPECIALIST_MODEL` phải đặt là |
|---|---|---|
| Free tier, **project cũ** (tạo trước đợt Google chặn) | Gemini 2.x | `gemini-2.5-flash` |
| Free tier, **project mới** | **Không có model nào** — xem giải thích bên dưới | *(không chạy được)* |
| **Đã bật billing** | Gemini 3.x | `gemini-flash-latest` ← mặc định trong code |

**Vì sao free tier + project mới không chạy được:** Gemini 2.x có 1.500 lượt Search grounding miễn phí/tháng nhưng đã bị Google khai tử với tài khoản mới (trả lỗi `404 — no longer available to new users`). Gemini 3.x thì vẫn gọi được, nhưng hạn mức Search grounding trên free tier bằng **0** (trả lỗi `429`). Nghĩa là mọi model đều bị chặn theo một trong hai kiểu — không có đường vòng nào ở tầng code.

**Cách nhận biết bạn đang dính lỗi nào:**

| Lỗi | Nguyên nhân | Cách xử lý |
|---|---|---|
| `404 NotFound` | Model Gemini 2.x, tài khoản mới | Đổi sang `gemini-flash-latest` **và** bật billing |
| `429` kèm `RESOURCE_EXHAUSTED` khi bật search | Gemini 3.x trên free tier (hạn mức search = 0) | Bật billing |
| `429` chỉ khi gọi nhiều lần | Chạm hạn mức lượt/ngày của model | Đợi reset (0h giờ Thái Bình Dương ≈ 14h giờ VN) |

Cấu hình model nằm ở [`lib/gemini-client.ts`](./lib/gemini-client.ts). Xem hạn mức thật của chính tài khoản bạn tại [aistudio.google.com/rate-limit](https://aistudio.google.com/rate-limit) — mục **Tools → Search grounding** mới là dòng quyết định, không phải dòng hạn mức model.

## API

Contract đầy đủ tại [`specs/001-op4u/contracts/search-api.md`](./specs/001-op4u/contracts/search-api.md).

| Endpoint | Mô tả |
|---|---|
| `POST /api/search` | Chạy Lớp 1 (nếu cần) + Lớp 2 + Lớp 3 cho Tầng 1 (Việt Nam) |
| `POST /api/search/expand` | Chạy Lớp 2 + Lớp 3 cho Tầng 2 (quốc tế), tái sử dụng nhóm chủ đề đã chọn ở Tầng 1 |

## Kiểm thử

```bash
npm test
```

47 unit test cho toàn bộ logic lõi: citation gate, orchestrator (chọn nhóm, câu hỏi làm rõ), aggregator (matchNote, xếp hạng, tổng hợp), topic-groups (prompt building). Kịch bản kiểm chứng thủ công đầy đủ (search thật, deadline, giấy tờ, mở rộng quốc tế) nằm ở [`specs/001-op4u/quickstart.md`](./specs/001-op4u/quickstart.md).

## Triển khai

### Vercel

Import repo vào Vercel và chọn framework Next.js. Người dùng có thể điền API key Gemini trực tiếp trên trang tìm kiếm. Key được giữ trong tab hiện tại, gửi đến API của Op4U khi tìm kiếm và dùng để gọi Gemini từ server. Bản demo công khai có thể chạy theo cách này mà không cần cấu hình một key dùng chung.

Với bản dùng riêng, có thể thêm `GEMINI_API_KEY` trong **Settings → Environment Variables** để làm key mặc định. Bật **Sensitive** cho biến trên Production hoặc Preview.

### Google AI Studio và Cloud Run

1. Push code lên GitHub (repo này).
2. Google AI Studio → **New app** → nút "+" trong ô prompt → **Import from GitHub** → dán link repo.
3. Chat vài vòng trong AI Studio để tinh chỉnh UI/UX và test lại quota thực tế.
4. Bấm **Deploy to Cloud Run**.

Chi tiết đầy đủ ở [`spec-ky-thuat-hoan-chinh-co-hoi-cua-toi.md`](./spec-ky-thuat-hoan-chinh-co-hoi-cua-toi.md) (mục 8).

## Nguyên tắc thiết kế có trách nhiệm

- **Không bịa nguồn** — mọi cơ hội hiển thị đều phải đi qua Citation Gate.
- **Không khẳng định chắc chắn** — ngôn ngữ luôn ở dạng gợi ý, khuyến khích người dùng tự kiểm chứng.
- **Không thu thập dữ liệu định danh** — không đăng nhập, không CCCD/số tài khoản, không lưu trữ lâu dài.

## Trạng thái dự án

Checklist theo yêu cầu nộp bài AI Riser Vietnam 2026 (hạn **30/08/2026**):

- [x] Ứng dụng hoàn chỉnh — 3 user story (tìm cơ hội, câu hỏi làm rõ, mở rộng quốc tế), tích hợp Google Calendar, 47 test pass, build production sạch
- [ ] Test với `GEMINI_API_KEY` thật, đo thời gian phản hồi và số lượt search thực tế
- [ ] Import vào Google AI Studio
- [ ] Deploy Cloud Run
- [ ] Thu thập phản hồi từ ≥3 người dùng thật
- [ ] Demo Video (YouTube, công khai)
- [ ] Bài đăng LinkedIn
- [ ] Nộp Form Hoàn thành AI Riser

## License

Dự án prototype cho cuộc thi AI Riser Vietnam 2026. Chưa xác định license chính thức.

---

<div align="center">

Xây dựng bằng phương pháp **Spec-Driven Development** · Thiết kế lấy cảm hứng editorial, tối giản · Made in Vietnam 🇻🇳

</div>
