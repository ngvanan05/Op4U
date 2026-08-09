---

description: "Task list template for feature implementation"
---

# Tasks: Op4U — Tìm cơ hội cho bạn

**Input**: Design documents from `/specs/001-op4u/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/search-api.md, quickstart.md

**Tests**: Bao gồm — spec không yêu cầu TDD nghiêm ngặt, nhưng `research.md` (mục 7) quyết định dùng Vitest cho logic thuần (`citation-gate`, `orchestrator`, `aggregator`) để không tốn quota Gemini khi test.

**Organization**: Task nhóm theo user story (US1 P1, US2 P2, US3 P2) từ `spec.md`, cho phép implement/test độc lập từng story.

## Format: `[ID] [P?] [Story] Description`

- **[P]**: Có thể chạy song song (khác file, không phụ thuộc task chưa xong)
- **[Story]**: US1 / US2 / US3
- Đường dẫn file lấy từ cấu trúc "Project Structure" trong `plan.md`

## Path Conventions

Next.js App Router, single project tại gốc `Op4U/`: `app/`, `lib/`, `components/`, `tests/unit/`.

---

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Khởi tạo project Next.js theo `plan.md`

- [x] T001 Khởi tạo Next.js 14+ (App Router, TypeScript) trong `Op4U/` — `package.json`, `tsconfig.json`, `next.config.js`, `app/layout.tsx` tối thiểu
- [x] T002 [P] Thêm dependency `@google/genai` vào `package.json`
- [x] T003 [P] Tạo `.env.example` với `GEMINI_API_KEY=` (không commit `.env.local` thật — thêm vào `.gitignore`)
- [x] T004 [P] Tạo `metadata.json` ở gốc repo khai báo `MAJOR_CAPABILITY_SERVER_SIDE_GEMINI_API` (theo mục 6.3 tài liệu tham khảo)
- [x] T005 [P] Cấu hình Vitest: `vitest.config.ts` + script `"test": "vitest run"` trong `package.json`

**Checkpoint**: `npm run dev` chạy được trang trống, `npm run test` chạy được (0 test)

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Hạ tầng lõi bắt buộc trước khi làm bất kỳ user story nào

**⚠️ CRITICAL**: Không bắt đầu Phase 3+ trước khi Phase này xong

- [x] T006 Tạo `lib/gemini-client.ts` — khởi tạo `@google/genai` client dùng chung từ `process.env.GEMINI_API_KEY`, throw lỗi rõ ràng nếu thiếu key
- [x] T007 [P] Tạo `lib/topic-groups.ts` — định nghĩa 6 `TopicGroup` (scholarship, career, startup, exchange, finance-policy, free-course) theo `data-model.md`, mỗi nhóm có `vnPromptTemplate` và `globalPromptTemplate` (mẫu prompt tham khảo mục 2 tài liệu gốc)
- [x] T008 [P] Tạo `lib/citation-gate.ts` — hàm `applyCitationGate(opportunities: Opportunity[]): Opportunity[]` loại bỏ mọi phần tử có `sources.length === 0` (FR-007)
- [x] T009 Tạo `lib/agents/orchestrator.ts` (Lớp 1) — gọi `gemini-flash-lite-latest` KHÔNG bật search, nhận `SearchProfile`, trả về `OrchestratorResult` (`selectedGroups`, `needsClarification`, `clarifyQuestion` luôn kèm option "Bỏ qua, tìm luôn" nếu có câu hỏi). **MUST validate `selectedGroups.length` sau khi parse (2 ≤ length ≤ 3)** — cắt bớt nếu Gemini trả >3, bổ sung nhóm mặc định nếu <2 (theo `data-model.md`) — phụ thuộc T006, T007
- [x] T010 Tạo `lib/agents/specialist.ts` (Lớp 2) — hàm `runSpecialist(groupId, tier, profile)` dùng `gemini-2.5-flash` (hoặc mới hơn) với `tools: [{googleSearch:{}}]`, chọn prompt theo `tier` ('vn' | 'global') từ `topic-groups.ts`, parse `groundingMetadata` thành `SpecialistResult` (bao gồm `searchQueriesUsed`) — phụ thuộc T006, T007
- [x] T011 Tạo `lib/agents/aggregator.ts` (Lớp 3) — gộp nhiều `SpecialistResult`, áp dụng `citation-gate`, xếp hạng, trả `AggregatedResult` theo `contracts/search-api.md`. **MUST sinh `matchNote` bằng template cố định lập trình** (không dùng trực tiếp text tự do từ Gemini) theo đúng công thức trong `data-model.md` — đảm bảo FR-009/SC-003 luôn đúng 100% bất kể LLM trả lời gì — phụ thuộc T008

**Checkpoint**: Foundation sẵn sàng — có thể bắt đầu song song các user story

---

## Phase 3: User Story 1 - Tìm cơ hội trong nước theo hoàn cảnh cá nhân (Priority: P1) 🎯 MVP

**Goal**: Người dùng nhập tuổi + mô tả tự do → nhận kết quả Tầng 1 (ưu tiên Việt Nam) chia theo nhóm, mỗi kết quả có nguồn thật.

**Independent Test**: Theo `quickstart.md` mục "Kịch bản kiểm chứng — User Story 1" — nhập hồ sơ rõ ràng, bấm "Tìm cơ hội", nhận kết quả có nguồn trong <30s.

### Tests for User Story 1 ⚠️

- [x] T012 [P] [US1] Unit test `tests/unit/citation-gate.test.ts` — xác nhận opportunity không có `sources` bị loại, có `sources` được giữ
- [x] T013 [P] [US1] Unit test `tests/unit/aggregator.test.ts` — xác nhận gộp nhiều `SpecialistResult`, xếp hạng, và `matchNote` của MỌI opportunity khớp đúng template cố định trong `data-model.md` (không chỉ kiểm tra "không chứa đủ điều kiện" — kiểm tra khớp toàn bộ format, kể cả khi mock Gemini trả text tùy ý cho lý do phù hợp)

### Implementation for User Story 1

- [x] T014 [P] [US1] `components/SearchForm.tsx` — form nhập tuổi (bắt buộc, validate 13-100 theo `spec.md` Assumptions), tỉnh/thành (tùy chọn), mô tả tự do (bắt buộc)
- [x] T015 [P] [US1] `components/SearchProgress.tsx` — hiển thị tiến trình theo tên nhóm đang tìm (nhận danh sách `selectedGroups` đang chạy)
- [x] T016 [P] [US1] `components/OpportunityCard.tsx` — hiển thị tên, mô tả, `matchNote` (ngôn ngữ mềm), link nguồn
- [x] T017 [US1] `components/ResultGroup.tsx` — 1 nhóm kết quả (label + danh sách `OpportunityCard`), xử lý trường hợp `opportunities: []` (hiển thị "chưa tìm thấy cho nhóm này") — phụ thuộc T016
- [x] T018 [US1] `app/api/search/route.ts` — POST handler: validate input (`age` trong khoảng 13-100, `description` không rỗng), gọi `orchestrator` (T009); nếu `needsClarification` và không có `clarifyAnswer` → trả câu hỏi; ngược lại chạy `Promise.all()` gọi `specialist` (T010, tier='vn') cho từng `selectedGroups`, rồi `aggregator` (T011), trả `AggregatedResult` theo `contracts/search-api.md` — lỗi ở 1 nhóm không được làm hỏng response tổng (catch riêng từng promise)
- [x] T019 [US1] `app/page.tsx` — màn hình nhập liệu, gọi `POST /api/search`, hiển thị `SearchProgress` khi đang tải, điều hướng sang kết quả khi có `status: "ok"` — phụ thuộc T014, T015, T018
- [x] T020 [US1] `app/results/page.tsx` — hiển thị danh sách `ResultGroup` từ kết quả Tầng 1 — phụ thuộc T017, T019

**Checkpoint**: User Story 1 hoạt động độc lập, kiểm chứng được theo `quickstart.md`

---

## Phase 4: User Story 2 - Làm rõ hoàn cảnh khi mô tả chưa đủ thông tin (Priority: P2)

**Goal**: Khi thiếu thông tin quan trọng, hệ thống hỏi đúng 1 câu dạng nút chọn nhanh kèm "Bỏ qua, tìm luôn", không chặn luồng chính.

**Independent Test**: Theo `quickstart.md` — nhập mô tả mơ hồ, xác nhận nhận câu hỏi 1 lần, bấm "Bỏ qua" vẫn ra kết quả.

### Tests for User Story 2 ⚠️

- [x] T021 [P] [US2] Unit test `tests/unit/orchestrator.test.ts` — xác nhận `clarifyQuestion.options` luôn chứa "Bỏ qua, tìm luôn" khi `needsClarification=true`, và không hỏi lại lần 2 trong cùng lượt khi đã có `clarifyAnswer`

### Implementation for User Story 2

- [x] T022 [P] [US2] `components/ClarifyQuestion.tsx` — hiển thị câu hỏi dạng nút chọn nhanh từ `clarifyQuestion`, luôn render nút "Bỏ qua, tìm luôn"
- [x] T023 [US2] Cập nhật `app/api/search/route.ts` (T018) để nhận `clarifyAnswer` (bao gồm giá trị `"skip"`) trong request body và truyền vào lần gọi `orchestrator` tiếp theo — không tạo file mới, sửa route đã có
- [x] T024 [US2] Cập nhật `app/page.tsx` (T019) để hiển thị `ClarifyQuestion` khi response là `status: "needs_clarification"`, gửi lại request kèm `clarifyAnswer` khi người dùng chọn hoặc bấm "Bỏ qua"

**Checkpoint**: User Story 1 và 2 cùng hoạt động độc lập

---

## Phase 5: User Story 3 - Mở rộng xem cơ hội quốc tế (Priority: P2)

**Goal**: Từ kết quả Tầng 1, người dùng bấm 1 nút để xem thêm cơ hội quốc tế (Tầng 2), gắn nhãn rõ ràng, tách biệt.

**Independent Test**: Theo `quickstart.md` — từ kết quả Tầng 1 có sẵn, bấm "Xem thêm cơ hội quốc tế", nhận danh sách mới gắn nhãn "🌍 Quốc tế".

### Implementation for User Story 3

- [x] T025 [US3] `app/api/search/expand/route.ts` — POST handler: nhận `age`/`province`/`description`/`selectedGroups`, chạy `Promise.all()` gọi `specialist` (T010, tier='global') cho từng nhóm, rồi `aggregator` (T011), trả `AggregatedResult` với `tier: "global"` theo `contracts/search-api.md`
- [x] T026 [P] [US3] `components/ExpandInternationalButton.tsx` — nút "🌍 Xem thêm cơ hội quốc tế", tự vô hiệu hóa (disabled) trong lúc đang tải để tránh gọi trùng lặp
- [x] T027 [US3] Cập nhật `app/results/page.tsx` (T020) để gọi `POST /api/search/expand` khi bấm nút, hiển thị kết quả Tầng 2 tách biệt bên dưới Tầng 1 với nhãn "🌍 Quốc tế" — phụ thuộc T025, T026

**Checkpoint**: Cả 3 user story hoạt động độc lập và cùng nhau

---

## Phase 6: Polish & Cross-Cutting Concerns

**Purpose**: Hoàn thiện chất lượng chung trước khi build/deploy (mục 8 tài liệu tham khảo)

- [ ] T028 Chạy toàn bộ kịch bản trong `specs/001-op4u/quickstart.md` thủ công, ghi lại `totalSearchQueriesUsed` thật cho mỗi lượt tìm kiếm
- [x] T029 [P] Grep kiểm tra không có field/log nào liên quan định danh cá nhân (CCCD, số tài khoản...) theo lệnh trong `quickstart.md` — 0 kết quả, đạt
- [ ] T030 Xác nhận SC-001 (kết quả Tầng 1 dưới 30 giây) bằng đo thời gian thực tế ít nhất 3 lần
- [x] T031 [P] Rà soát toàn bộ `matchNote` hiển thị không chứa cụm "đủ điều kiện" (kiểm tra thủ công + đối chiếu test T013) — xác nhận: cụm này chỉ xuất hiện trong prompt instruction (dặn Gemini không dùng), `matchNote` thực tế build từ template cố định trong `aggregator.ts`, không thể chứa cụm này
- [ ] T032 Lên kế hoạch thu thập phản hồi người dùng thật (SC-005) — gửi link demo cho ≥3 người quen đa dạng ngành/độ tuổi (Bước 7, mục 8 tài liệu tham khảo), ghi lại số liệu/phản hồi thật để đính kèm Form Hoàn thành AI Riser trước hạn 30/08/2026 — hoạt động ngoài phạm vi code, không có file đích cụ thể

---

## Phase 7: Tăng cường minh bạch & dữ liệu cơ hội (bổ sung sau khi so sánh với govmind-ai-platform)

**Bối cảnh**: So sánh Op4U với dự án tham khảo govmind-ai-platform cho thấy 3 điểm đáng bổ sung, không mâu thuẫn với FR-012/FR-013 (không tài khoản, không định danh cá nhân): deadline hạn nộp, giấy tờ cần chuẩn bị (cả hai đều là dữ liệu mô tả *cơ hội*, không phải thu thập từ người dùng), và hiển thị câu search thật (đã dự tính từ tài liệu tham khảo gốc mục 7 nhưng chưa implement).

- [x] T033 [P] Thêm `deadline: string | null` và `requiredDocuments: string[]` vào `Opportunity`/`RawOpportunity` trong `lib/types.ts`; thêm `searchQueries: string[]` vào `ResultGroup`
- [x] T034 Cập nhật prompt trong `lib/topic-groups.ts` yêu cầu Gemini điền `deadline`/`requiredDocuments` CHỈ khi nguồn nêu rõ, không suy đoán
- [x] T035 Cập nhật `lib/agents/specialist.ts` parse 2 field mới từ response JSON, validate kiểu dữ liệu (bỏ qua nếu không đúng string/mảng string)
- [x] T036 Cập nhật `lib/agents/aggregator.ts` truyền `deadline`/`requiredDocuments` qua, gán `searchQueries` cho mỗi `ResultGroup` từ `searchQueriesUsed` của specialist result tương ứng
- [x] T037 [P] Cập nhật `components/OpportunityCard.tsx` hiển thị badge deadline (nếu có) và danh sách giấy tờ cần chuẩn bị (nếu có)
- [x] T038 [P] Cập nhật `components/ResultGroup.tsx` hiển thị câu search thật đã dùng cho nhóm đó (dạng `<details>` thu gọn, không chiếm chỗ mặc định)
- [x] T039 [P] Cập nhật `tests/unit/aggregator.test.ts`: test truyền đúng deadline/requiredDocuments (kể cả null/rỗng), test `searchQueries` gán đúng theo nhóm
- [x] T040 Đồng bộ `data-model.md` và `contracts/search-api.md` với field mới

**Checkpoint**: `tsc --noEmit`, `npm run build`, `npm test` đều sạch sau khi bổ sung.

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: không phụ thuộc gì — bắt đầu ngay
- **Foundational (Phase 2)**: phụ thuộc Setup — CHẶN toàn bộ user story
- **User Stories (Phase 3-5)**: đều phụ thuộc Foundational; US2 và US3 sửa file đã tạo ở US1 (`app/api/search/route.ts`, `app/page.tsx`, `app/results/page.tsx`) nên nên làm US1 trước, nhưng về mặt logic nghiệp vụ US2/US3 độc lập với nhau
- **Polish (Phase 6)**: phụ thuộc toàn bộ user story muốn có trong bản demo

### User Story Dependencies

- **US1 (P1)**: không phụ thuộc story khác — MVP
- **US2 (P2)**: phụ thuộc Foundational; về code chỉnh sửa file của US1 nhưng nghiệp vụ độc lập, test riêng được
- **US3 (P2)**: phụ thuộc Foundational; route API riêng (`/api/search/expand`), chỉ chỉnh `app/results/page.tsx` của US1 để gắn nút

### Parallel Opportunities

- T002-T005 (Setup) chạy song song
- T007, T008 (Foundational) chạy song song sau T006
- T012, T013 (test US1) chạy song song
- T014, T015, T016 (component US1) chạy song song
- T021 (test US2) độc lập, chạy song song với US1 sau khi Foundational xong
- T026 (component US3) chạy song song với T025

---

## Parallel Example: User Story 1

```bash
# Song song sau khi Foundational (Phase 2) xong:
Task: "Unit test citation-gate trong tests/unit/citation-gate.test.ts"
Task: "Unit test aggregator trong tests/unit/aggregator.test.ts"
Task: "SearchForm.tsx"
Task: "SearchProgress.tsx"
Task: "OpportunityCard.tsx"
```

---

## Implementation Strategy

### MVP First (User Story 1)

1. Phase 1: Setup
2. Phase 2: Foundational (bắt buộc trước, chặn mọi story)
3. Phase 3: User Story 1
4. **DỪNG và KIỂM CHỨNG**: chạy `quickstart.md` mục US1 độc lập
5. Đây đã là bản demo tối thiểu dùng được cho AI Riser

### Incremental Delivery

1. Setup + Foundational → nền tảng sẵn sàng
2. + User Story 1 → kiểm chứng độc lập → demo được (MVP)
3. + User Story 2 → kiểm chứng độc lập → demo được
4. + User Story 3 → kiểm chứng độc lập → demo được (điểm sáng tạo cho video demo, mục 10 tài liệu tham khảo)
5. Phase 6: Polish trước khi push GitHub → import AI Studio → deploy Cloud Run

---

## Notes

- [P] = khác file, không phụ thuộc task chưa xong trong cùng phase
- [Story] gắn task với user story để truy vết
- T018/T019/T020 (US1) bị sửa tiếp ở T023/T024 (US2) và T027 (US3) — đây là các thay đổi bổ sung có chủ đích, không phải xung đột
- Citation Gate (T008, dùng trong T011) là bất biến bắt buộc — không được bỏ qua ở bất kỳ story nào
- Dừng ở bất kỳ checkpoint nào để kiểm chứng độc lập trước khi tiếp tục
