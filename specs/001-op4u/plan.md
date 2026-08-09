# Implementation Plan: Op4U — Tìm cơ hội cho bạn

**Branch**: `001-op4u` | **Date**: 2026-08-08 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-op4u/spec.md`

## Summary

Op4U là ứng dụng web (Next.js/React) nhận hoàn cảnh cá nhân của người dùng (tuổi bắt buộc, tỉnh/thành tùy chọn, mô tả tự do) và trả về danh sách cơ hội (học bổng, việc làm/thực tập, khởi nghiệp, trao đổi thanh niên, chính sách tài chính, khóa học miễn phí) có nguồn dẫn chứng thật, ưu tiên tuyệt đối cơ hội tại Việt Nam. Cách tiếp cận kỹ thuật: một pipeline 3 lớp gồm các lệnh gọi Gemini API thuần (không dùng Google ADK) chạy hoàn toàn phía server — Lớp 1 điều phối chọn nhóm chủ đề, Lớp 2 chạy song song các "agent chuyên đề" có bật Google Search grounding để tìm nguồn thật, Lớp 3 tổng hợp và xếp hạng kết quả trong khi vẫn giữ nguyên citation. Một citation gate lọc bỏ mọi kết quả không có nguồn thật trước khi trả về client.

## Technical Context

**Language/Version**: TypeScript 5.x / Node.js 20+ (App Router của Next.js)

**Primary Dependencies**: Next.js 14+ (React 18+), `@google/genai` (Gemini API SDK chính thức, hỗ trợ Google Search grounding qua `tools: [{googleSearch: {}}]`)

**Storage**: N/A — không có database, không lưu trữ lâu dài. Toàn bộ state (hồ sơ tìm kiếm, kết quả) chỉ tồn tại trong bộ nhớ của 1 request/response hoặc state phía client trong phiên trình duyệt hiện tại.

**Testing**: Vitest (unit test cho `lib/agents/*` — mock response Gemini để test citation gate, logic chọn nhóm chủ đề, merge Tầng 1/Tầng 2) + kiểm thử thủ công theo `quickstart.md`

**Target Platform**: Web (trình duyệt hiện đại), deploy Google Cloud Run sau khi import qua Google AI Studio

**Project Type**: Web application (Next.js full-stack: frontend + API routes trong cùng 1 project — không tách backend/frontend riêng vì đây là yêu cầu bắt buộc để tương thích AI Studio "Import from GitHub", xem mục 6 tài liệu tham khảo)

**Performance Goals**: Kết quả Tầng 1 hiển thị trong dưới 30 giây (SC-001); các agent chuyên đề Lớp 2 MUST chạy song song (`Promise.all()`), không tuần tự, để tránh cộng dồn độ trễ

**Constraints**: Mọi lệnh gọi Gemini API MUST chạy phía server (Next.js Route Handlers dưới `app/api/`), không bao giờ gọi trực tiếp từ JS phía client vì API key là secret; không lưu thông tin định danh cá nhân (CCCD, số tài khoản...); không có tính năng đăng nhập/tài khoản

**Scale/Scope**: Demo/hackathon prototype — quy mô nhỏ (vài người dùng thử nghiệm thật theo SC-005), không cần thiết kế cho tải lớn; 6 nhóm chủ đề cố định, mỗi lượt tìm kiếm chạy tối đa 2-3 nhóm song song ở Tầng 1, cộng thêm tối đa 2-3 ở Tầng 2 nếu người dùng mở rộng

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

`.specify/memory/constitution.md` hiện vẫn là template mặc định, chưa được điền nguyên tắc dự án cụ thể (không có principle nào được ratify). Không có gate nào để áp dụng — bỏ qua bước kiểm tra constitution cho plan này. Khuyến nghị: chạy `/speckit-constitution` sau khi có thời gian để thiết lập nguyên tắc chính thức cho các feature sau.

## Project Structure

### Documentation (this feature)

```text
specs/001-op4u/
├── plan.md              # File này (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md         # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   └── search-api.md
└── tasks.md             # Phase 2 output (/speckit-tasks — chưa tạo ở bước này)
```

### Source Code (repository root — `Op4U/`)

```text
app/
├── page.tsx                    # Landing page — giới thiệu sản phẩm, CTA vào /search (bổ sung sau MVP)
├── layout.tsx                  # Root layout — font, TopNav dùng chung mọi trang
├── search/
│   └── page.tsx                 # Màn hình nhập liệu (tuổi, tỉnh/thành, mô tả tự do) + tìm kiếm thật
├── results/
│   └── page.tsx                 # Màn hình kết quả (chia theo nhóm, nút "Xem thêm cơ hội quốc tế")
└── api/
    └── search/
        ├── route.ts             # POST — nhận hồ sơ tìm kiếm, chạy pipeline 3 lớp, trả kết quả Tầng 1
        └── expand/route.ts      # POST — chạy Lớp 2+3 cho Tầng 2, lọc bỏ nhóm không hỗ trợ quốc tế

lib/
├── agents/
│   ├── orchestrator.ts          # Lớp 1 — chọn 2-3 nhóm chủ đề, sinh câu hỏi làm rõ (nếu cần)
│   ├── specialist.ts            # Lớp 2 — 1 agent dùng chung cho mọi nhóm, đổi system prompt theo nhóm + theo tầng (VN/quốc tế), bật Google Search grounding
│   └── aggregator.ts            # Lớp 3 — gộp, xếp hạng, giữ nguyên citation
├── citation-gate.ts             # Lọc bỏ kết quả không có nguồn thật trong grounding metadata
├── topic-groups.ts              # Định nghĩa 6 nhóm chủ đề + system prompt template cho từng nhóm/tầng
├── topic-label.ts               # stripEmoji() — bỏ icon khỏi label khi hiển thị UI
└── gemini-client.ts             # Khởi tạo & wrap Gemini SDK client dùng chung

components/
├── TopNav.tsx                    # Nav dùng chung mọi trang, đổi CTA/back-link theo route
├── SearchForm.tsx                # Form nhập tuổi/tỉnh-thành/mô tả
├── ClarifyQuestion.tsx           # UI câu hỏi làm rõ dạng nút chọn nhanh + nút "Bỏ qua, tìm luôn"
├── SearchProgress.tsx            # Hiển thị tiến trình theo tên nhóm đang tìm
├── ResultGroup.tsx               # 1 nhóm kết quả
├── OpportunityCard.tsx           # 1 cơ hội — tên, mô tả, mức độ phù hợp (ngôn ngữ mềm), deadline, giấy tờ, link nguồn
└── ExpandInternationalButton.tsx # Nút "Xem thêm cơ hội quốc tế" (kích hoạt Tầng 2)

tests/
└── unit/
    ├── citation-gate.test.ts
    ├── orchestrator.test.ts
    ├── aggregator.test.ts
    └── topic-groups.test.ts

metadata.json                     # Khai báo MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API cho AI Studio
```

**Structure Decision**: Next.js App Router full-stack đơn project (frontend + API routes chung 1 repo) — đây là **Option 2 rút gọn** (web application) nhưng không tách `backend/`/`frontend/` thành 2 thư mục riêng, vì Next.js App Router đã gộp cả hai (`app/api/` là backend, `app/*/page.tsx` là frontend) và đây là cấu trúc mặc định mà Google AI Studio "Import from GitHub" nhận diện tốt nhất (bắt buộc theo mục 6.2 tài liệu tham khảo).

## Complexity Tracking

*Không có vi phạm constitution cần biện minh — bảng này để trống vì constitution chưa được thiết lập (xem Constitution Check ở trên).*
