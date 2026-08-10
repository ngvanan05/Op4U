# Data Model: Op4U

Không có database — các "entity" dưới đây là kiểu dữ liệu TypeScript truyền trong request/response, không phải bảng lưu trữ.

## SearchProfile

Input của một lượt tìm kiếm (từ `spec.md` — Key Entities: Hồ sơ tìm kiếm).

| Field | Type | Required | Validation |
|---|---|---|---|
| `age` | `number` | Yes | Số nguyên, 13 ≤ age ≤ 100 (theo Assumptions trong `spec.md`, không phải suy đoán tự do) |
| `province` | `string \| null` | No | Tên tỉnh/thành hợp lệ của Việt Nam nếu có, hoặc `null` |
| `description` | `string` | Yes | Không rỗng sau khi trim; độ dài tối thiểu khuyến nghị ~10 ký tự để trích xuất hữu ích |
| `clarifyAnswer` | `string \| null` | No | Câu trả lời cho câu hỏi làm rõ của Lớp 1 (nếu có), hoặc `null`/`"skip"` nếu người dùng bấm "Bỏ qua, tìm luôn" |

**Trạng thái**: chỉ tồn tại trong bộ nhớ của 1 request; không được ghi vào storage nào.

## TopicGroup

1 trong 6 nhóm chủ đề cố định (Key Entities: Nhóm chủ đề).

| Field | Type | Mô tả |
|---|---|---|
| `id` | `'scholarship' \| 'career' \| 'startup' \| 'exchange' \| 'finance-policy' \| 'free-course'` | Mã nhóm (tương ứng A-F trong tài liệu tham khảo) |
| `label` | `string` | Tên hiển thị (vd "🎓 Học bổng & Giáo dục") |
| `vnPromptTemplate` | `string` | System prompt Tầng 1 (ưu tiên Việt Nam) |
| `globalPromptTemplate` | `string` | System prompt Tầng 2 (mở rộng quốc tế) |

Định nghĩa tĩnh trong `lib/topic-groups.ts`, không phải dữ liệu runtime.

## OrchestratorResult (output Lớp 1)

| Field | Type | Mô tả |
|---|---|---|
| `selectedGroups` | `TopicGroup['id'][]` | 2-3 nhóm chủ đề được chọn. `orchestrator.ts` MUST validate độ dài mảng (2 ≤ length ≤ 3) sau khi parse response Gemini; nếu Gemini trả về ngoài khoảng này, cắt bớt (>3) hoặc bổ sung nhóm mặc định theo tần suất phổ biến (<2) trước khi trả `OrchestratorResult` |
| `needsClarification` | `boolean` | Có cần hỏi lại không |
| `clarifyQuestion` | `{ text: string; options: string[] } \| null` | Câu hỏi dạng nút chọn nhanh (options MUST luôn kèm "Bỏ qua, tìm luôn") |

## Opportunity (Key Entities: Cơ hội)

| Field | Type | Validation |
|---|---|---|
| `id` | `string` | Duy nhất trong 1 response |
| `groupId` | `TopicGroup['id']` | Nhóm chủ đề nguồn |
| `tier` | `'vn' \| 'global'` | Tầng 1 hay Tầng 2 |
| `title` | `string` | Không rỗng |
| `description` | `string` | Mô tả ngắn |
| `matchNote` | `string` | Câu diễn đạt mềm bắt buộc, KHÔNG được chứa "đủ điều kiện" (FR-009). **Sinh bằng code, không phó mặc cho LLM**: `aggregator.ts` MUST build chuỗi này từ template cố định `` `Đây là cơ hội có khả năng phù hợp, dựa trên ${sourceTitle} — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ.` `` (nội suy tên nguồn đầu tiên trong `sources`), không dùng trực tiếp text tự do do Gemini trả về cho trường này — prompt chỉ dùng để Gemini đánh giá mức độ phù hợp/lý do, không dùng để tạo câu hiển thị cuối cùng. |
| `sources` | `{ title: string; url: string }[]` | **Tối thiểu 1 phần tử** — nếu rỗng, `citation-gate.ts` MUST loại bỏ opportunity này trước khi trả về client (FR-007) |
| `deadline` | `string \| null` | Nguyên văn hạn nộp tìm được trong nguồn (vd "Hạn chót: 30/9/2026"). `null` nếu nguồn không đề cập — prompt MUST cấm suy đoán/ước lượng ngày (không có FR riêng, bổ sung theo yêu cầu người dùng sau khi so sánh với govmind-ai-platform) |
| `deadlineDate` | `string \| null` | Ngày ISO `YYYY-MM-DD`, CHỈ điền khi nguồn nêu năm/tháng/ngày cụ thể (không phải mô tả tương đối như "còn 12 ngày"). `specialist.ts` MUST validate đúng format VÀ là ngày lịch thật (không chấp nhận vd "2026-02-30") trước khi gán, sai thì coi như `null`. Dùng để build link "Thêm vào Google Calendar" (`lib/google-calendar.ts`) — bổ sung cho hạng mục "Tích hợp công nghệ Google" khi nộp AI Riser Vietnam 2026, không cần OAuth/đăng nhập Google (không vi phạm FR-012) |
| `requiredDocuments` | `string[]` | Giấy tờ cần chuẩn bị, trích từ nguồn thật. Mảng rỗng nếu nguồn không đề cập — không suy đoán giấy tờ "thường cần". Đây là mô tả yêu cầu của cơ hội, KHÔNG phải thu thập giấy tờ của người dùng — không vi phạm FR-013 |

## SpecialistResult (output Lớp 2, trước khi qua citation gate)

| Field | Type | Mô tả |
|---|---|---|
| `groupId` | `TopicGroup['id']` | |
| `tier` | `'vn' \| 'global'` | |
| `rawOpportunities` | `Opportunity[]` (gồm cả `deadline`, `requiredDocuments`) | Có thể chứa phần tử `sources: []` — sẽ bị lọc ở bước tổng hợp |
| `searchQueriesUsed` | `string[]` | Từ `groundingMetadata.webSearchQueries` — dùng để log số lượt search thật (mục 5 tài liệu tham khảo: "log lại số liệu thật khi test") |

## AggregatedResult (output Lớp 3 / response cuối cùng của API)

| Field | Type | Mô tả |
|---|---|---|
| `groups` | `{ groupId: TopicGroup['id']; label: string; opportunities: Opportunity[]; searchQueries: string[] }[]` | Đã qua citation gate, đã xếp hạng, chia theo nhóm (FR-014). `searchQueries` = `searchQueriesUsed` của specialist result tương ứng — hiển thị cho người dùng để tăng minh bạch (đã ghi trong tài liệu tham khảo gốc mục 7 nhưng trước đó chưa implement, chỉ có tổng số lượt) |
| `tier` | `'vn' \| 'global'` | Tầng của response này (1 response chỉ chứa 1 tầng — client gọi lại API với `tier: 'global'` khi bấm mở rộng) |
| `totalSearchQueriesUsed` | `number` | Tổng số lượt search thật đã dùng — hiển thị/log để theo dõi quota |

## State Transitions (luồng UI, không phải state machine lưu trữ)

```
[Nhập liệu] --submit--> [Lớp 1: Điều phối]
  --needsClarification=true--> [Hỏi 1 câu / Bỏ qua] --> [Lớp 2 + Lớp 3: Tầng 1]
  --needsClarification=false--> [Lớp 2 + Lớp 3: Tầng 1]
[Kết quả Tầng 1] --bấm "Xem thêm quốc tế"--> [Lớp 2 + Lớp 3: Tầng 2 (cùng selectedGroups)] --> [Kết quả Tầng 1 + Tầng 2]
```
