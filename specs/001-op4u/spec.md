# Feature Specification: Op4U — Tìm cơ hội cho bạn (Opportunities for You)

**Feature Branch**: `001-op4u`

**Created**: 2026-08-08

**Status**: Draft

**Input**: User description: "Op4U (Opportunities for You) — nền tảng giúp người trẻ Việt Nam kể hoàn cảnh cá nhân (tuổi bắt buộc, tỉnh/thành tùy chọn, mô tả tự do) để AI search thật trên mạng và trả về các cơ hội phù hợp (học bổng, nghề nghiệp/thực tập, khởi nghiệp/tài trợ, trao đổi thanh niên/lãnh đạo trẻ, chính sách tài chính trong nước, khóa học/chứng chỉ miễn phí), ưu tiên tuyệt đối cơ hội tại Việt Nam hoặc suất dành riêng cho công dân Việt Nam trong chương trình quốc tế (Tầng 1, chạy mặc định), với tùy chọn mở rộng xem cơ hội quốc tế mở cho mọi quốc tịch (Tầng 2, chỉ khi người dùng bấm nút 'Xem thêm cơ hội quốc tế'). Mỗi kết quả bắt buộc phải có nguồn dẫn chứng thật (citation gate). Ngôn ngữ hiển thị không bao giờ khẳng định 'đủ điều kiện'. Nếu AI cần hỏi thêm, chỉ được hỏi đúng 1 câu dạng nút chọn nhanh, luôn có nút 'Bỏ qua, tìm luôn'. Không có đăng nhập/tài khoản, không lưu thông tin định danh. Nộp cho AI Riser Vietnam 2026, hạn 30/08/2026, deploy qua Google AI Studio → Cloud Run. Tài liệu tham khảo đầy đủ: Op4U/spec-ky-thuat-hoan-chinh-co-hoi-cua-toi.md."

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Tìm cơ hội trong nước theo hoàn cảnh cá nhân (Priority: P1)

Một người trẻ Việt Nam (sinh viên, người mới tốt nghiệp, người đi làm, nông dân...) nhập tuổi, tỉnh/thành (tùy chọn), và mô tả tự do về hoàn cảnh/mong muốn của mình (ví dụ: "học CNTT, đã tốt nghiệp, muốn tìm học bổng thạc sĩ hoặc thực tập"). Hệ thống trả về danh sách cơ hội phù hợp — ưu tiên cơ hội tại Việt Nam hoặc suất dành cho công dân Việt Nam — mỗi cơ hội kèm nguồn dẫn chứng thật.

**Why this priority**: Đây là luồng giá trị cốt lõi và duy nhất bắt buộc phải hoạt động để sản phẩm có ý nghĩa — không có luồng này thì không có sản phẩm.

**Independent Test**: Nhập tuổi + mô tả tự do, bấm "Tìm cơ hội", xác nhận nhận được ít nhất một nhóm kết quả (hoặc thông báo rõ ràng không tìm thấy), mỗi kết quả có nguồn dẫn chứng thật kèm theo.

**Acceptance Scenarios**:

1. **Given** người dùng đã nhập tuổi hợp lệ và mô tả tự do đủ rõ ràng, **When** bấm "Tìm cơ hội", **Then** hệ thống hiển thị tiến trình tìm kiếm theo tên nhóm chủ đề liên quan, sau đó trả về kết quả chia theo nhóm, mỗi kết quả có link nguồn thật.
2. **Given** kết quả tìm được không có nguồn thật đi kèm, **When** hệ thống tổng hợp kết quả hiển thị, **Then** cơ hội đó bị loại khỏi danh sách hiển thị, không được hiển thị mù mờ hay bịa nguồn.
3. **Given** một cơ hội đạt tiêu chí phù hợp, **When** hiển thị cho người dùng, **Then** ngôn ngữ dùng là "có khả năng phù hợp, dựa trên [nguồn] — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ", không bao giờ khẳng định "bạn đủ điều kiện".

---

### User Story 2 - Làm rõ hoàn cảnh khi mô tả chưa đủ thông tin (Priority: P2)

Khi mô tả tự do của người dùng thiếu thông tin quan trọng để tìm kiếm chính xác (ví dụ: chưa rõ đang là sinh viên hay đã đi làm), hệ thống hỏi lại đúng một câu dạng nút chọn nhanh, luôn kèm nút "Bỏ qua, tìm luôn" để người dùng không bị chặn.

**Why this priority**: Cải thiện đáng kể độ chính xác kết quả mà không làm chậm hoặc khóa cứng luồng chính — quan trọng nhưng hệ thống vẫn dùng được nếu thiếu tính năng này (sẽ tìm với thông tin có sẵn).

**Independent Test**: Nhập mô tả cố tình mơ hồ về tình trạng học tập/việc làm, xác nhận hệ thống hỏi đúng 1 câu dạng nút chọn kèm nút bỏ qua, và việc bấm "Bỏ qua" vẫn cho ra kết quả tìm kiếm.

**Acceptance Scenarios**:

1. **Given** mô tả tự do thiếu một thông tin quan trọng (vd tình trạng học tập/việc làm), **When** hệ thống phân tích yêu cầu, **Then** hệ thống hỏi lại đúng 1 câu dạng nút chọn nhanh (không phải câu hỏi mở), có tối thiểu một nút "Bỏ qua, tìm luôn".
2. **Given** người dùng bấm "Bỏ qua, tìm luôn", **When** hệ thống tiếp tục xử lý, **Then** hệ thống tìm kiếm với thông tin hiện có, không hỏi thêm câu nào khác trong cùng lượt tìm kiếm.

---

### User Story 3 - Mở rộng xem cơ hội quốc tế (Priority: P2)

Sau khi xem kết quả ưu tiên Việt Nam, người dùng bấm nút "Xem thêm cơ hội quốc tế" để xem thêm các cơ hội mở cho mọi quốc tịch, được gắn nhãn rõ ràng để phân biệt với kết quả ưu tiên Việt Nam.

**Why this priority**: Tăng giá trị và chiều sâu sản phẩm, thể hiện rõ tư duy "Việt Nam ưu tiên, thế giới mở rộng" — là điểm khác biệt sáng tạo nhưng không phải điều kiện tối thiểu để sản phẩm hoạt động.

**Independent Test**: Từ màn hình kết quả đã có (Tầng 1), bấm "Xem thêm cơ hội quốc tế", xác nhận có thêm danh sách kết quả mới được nạp, gắn nhãn "🌍 Quốc tế" rõ ràng, tách biệt khỏi danh sách ban đầu.

**Acceptance Scenarios**:

1. **Given** người dùng đang xem kết quả Tầng 1 (ưu tiên Việt Nam), **When** bấm "Xem thêm cơ hội quốc tế", **Then** hệ thống tìm kiếm bổ sung cho đúng các nhóm chủ đề đã tìm ở Tầng 1, mở rộng phạm vi ra toàn cầu, không giới hạn quốc tịch.
2. **Given** kết quả Tầng 2 đã tải xong, **When** hiển thị cho người dùng, **Then** danh sách Tầng 2 được gắn nhãn rõ (ví dụ "🌍 Quốc tế") và không trộn lẫn với danh sách Tầng 1.

---

### Edge Cases

- Người dùng nhập tuổi không hợp lệ (âm, quá lớn, không phải số) → hệ thống yêu cầu nhập lại, không cho tìm kiếm với tuổi không hợp lệ.
- Mô tả tự do bị bỏ trống hoặc quá ngắn để trích xuất thông tin hữu ích → hệ thống vẫn cố tìm kiếm dựa trên tuổi/tỉnh thành nếu có, hoặc thông báo cần thêm mô tả.
- Không tìm được cơ hội nào có nguồn thật phù hợp → hiển thị thông báo rõ ràng "chưa tìm thấy cơ hội phù hợp" thay vì màn hình trống hoặc lỗi.
- Toàn bộ tìm kiếm cho một nhóm chủ đề thất bại (lỗi kỹ thuật, hết hạn ngạch tìm kiếm) → các nhóm khác vẫn hiển thị kết quả bình thường, nhóm lỗi hiển thị thông báo riêng thay vì làm hỏng toàn bộ trang kết quả.
- Người dùng bấm "Xem thêm cơ hội quốc tế" nhiều lần liên tiếp → không gọi tìm kiếm trùng lặp, hoặc vô hiệu hóa nút trong lúc đang tải.
- Câu hỏi làm rõ (User Story 2) không được trả lời trong thời gian hợp lý → coi như người dùng chọn "Bỏ qua, tìm luôn".

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Hệ thống MUST cho phép người dùng nhập tuổi (bắt buộc), tỉnh/thành (tùy chọn), và mô tả tự do (bắt buộc) về hoàn cảnh cá nhân.
- **FR-002**: Hệ thống MUST phân tích mô tả để xác định 2-3 nhóm chủ đề cơ hội liên quan nhất trong 6 nhóm: Học bổng & Giáo dục, Nghề nghiệp & Thực tập, Khởi nghiệp & Tài trợ, Trao đổi thanh niên/Lãnh đạo trẻ, Chính sách tài chính trong nước, Khóa học/Chứng chỉ miễn phí.
- **FR-003**: Hệ thống MUST tìm kiếm thông tin thật trên mạng (không dùng dữ liệu giả lập/mock) cho mỗi nhóm chủ đề đã chọn.
- **FR-004**: Hệ thống MUST ưu tiên tuyệt đối cơ hội tại Việt Nam hoặc suất dành riêng cho công dân Việt Nam trong chương trình quốc tế làm kết quả mặc định (Tầng 1), hiển thị ngay khi tìm kiếm hoàn tất.
- **FR-005**: Hệ thống MUST cung cấp một hành động rõ ràng ("Xem thêm cơ hội quốc tế") để mở rộng tìm kiếm sang cơ hội quốc tế mở cho mọi quốc tịch (Tầng 2), chỉ kích hoạt khi người dùng chủ động yêu cầu.
- **FR-006**: Hệ thống MUST gắn nhãn rõ ràng để phân biệt kết quả Tầng 2 (quốc tế) với kết quả Tầng 1 (ưu tiên Việt Nam) khi hiển thị.
- **FR-007**: Hệ thống MUST loại bỏ khỏi kết quả hiển thị bất kỳ cơ hội nào không có nguồn dẫn chứng thật đi kèm (citation gate) — không được hiển thị hoặc suy diễn thông tin không có nguồn xác thực.
- **FR-008**: Mỗi cơ hội hiển thị MUST kèm theo link nguồn thật đã dùng để xác định cơ hội đó.
- **FR-009**: Hệ thống MUST diễn đạt mức độ phù hợp bằng ngôn ngữ mềm ("có khả năng phù hợp, dựa trên [nguồn] — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ"), không bao giờ khẳng định chắc chắn người dùng "đủ điều kiện".
- **FR-010**: Khi thông tin từ mô tả tự do chưa đủ để tìm kiếm chính xác, hệ thống MUST hỏi lại đúng 1 câu dạng lựa chọn nhanh (không phải câu hỏi mở), và MUST luôn cung cấp lựa chọn "Bỏ qua, tìm luôn".
- **FR-011**: Hệ thống MUST hiển thị tiến trình tìm kiếm theo tên từng nhóm chủ đề đang được xử lý (không hiển thị màn hình trắng/chờ không rõ trạng thái) trong lúc tìm kiếm.
- **FR-012**: Hệ thống MUST KHÔNG cung cấp tính năng đăng nhập/tài khoản.
- **FR-013**: Hệ thống MUST KHÔNG thu thập hoặc lưu trữ bất kỳ thông tin định danh cá nhân nào của người dùng (CCCD, số tài khoản ngân hàng, v.v.) — chỉ giới hạn ở tuổi, tỉnh/thành (tùy chọn), và mô tả tự do.
- **FR-014**: Hệ thống MUST chia kết quả hiển thị theo từng nhóm chủ đề đã tìm kiếm (ví dụ "Học bổng", "Nghề nghiệp"), mỗi kết quả gồm tên, mô tả ngắn, mức độ phù hợp, và nguồn.

### Key Entities *(include if feature involves data)*

- **Hồ sơ tìm kiếm (Search Profile)**: đại diện cho input của một lượt tìm kiếm — tuổi, tỉnh/thành (tùy chọn), mô tả tự do, và câu trả lời cho câu hỏi làm rõ (nếu có). Tồn tại trong phạm vi một phiên tìm kiếm, không được lưu trữ lâu dài hay gắn với danh tính người dùng.
- **Cơ hội (Opportunity)**: một kết quả tìm kiếm — thuộc 1 trong 6 nhóm chủ đề, có tên, mô tả, mức độ phù hợp (diễn đạt mềm), và ít nhất một nguồn dẫn chứng thật (link).
- **Nhóm chủ đề (Topic Group)**: 1 trong 6 danh mục cố định dùng để phân loại và định hướng tìm kiếm (Học bổng, Nghề nghiệp, Khởi nghiệp, Trao đổi thanh niên, Chính sách tài chính, Khóa học miễn phí).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Người dùng nhận được kết quả tìm kiếm đầu tiên (Tầng 1) trong vòng dưới 30 giây kể từ khi bấm "Tìm cơ hội", trong điều kiện mạng và dịch vụ tìm kiếm bình thường.
- **SC-002**: 100% cơ hội hiển thị trong kết quả có kèm theo ít nhất một nguồn dẫn chứng thật, kiểm chứng được.
- **SC-003**: 0% câu trả lời hiển thị dùng ngôn ngữ khẳng định chắc chắn "đủ điều kiện" — toàn bộ dùng cách diễn đạt mềm theo đúng quy định.
- **SC-004**: Khi cần làm rõ, hệ thống không hỏi quá 1 câu trong một lượt tìm kiếm, và người dùng luôn có thể bỏ qua để nhận kết quả ngay.
- **SC-005**: Ít nhất 3 người dùng thử nghiệm thực tế (đa dạng ngành/độ tuổi) hoàn thành được một lượt tìm kiếm trọn vẹn (từ nhập thông tin đến xem kết quả) mà không gặp lỗi chặn luồng.
- **SC-006**: Người dùng có thể mở rộng sang cơ hội quốc tế bằng đúng 1 thao tác (1 lần bấm) từ màn hình kết quả Tầng 1.

## Assumptions

- Người dùng mục tiêu là người trẻ Việt Nam (sinh viên, mới tốt nghiệp, người đi làm, nông dân, người khởi nghiệp...) có thể tự mô tả hoàn cảnh bằng tiếng Việt.
- Hệ thống có quyền truy cập một dịch vụ tìm kiếm/AI có khả năng tra cứu thông tin thật trên internet kèm metadata nguồn (không tự phát triển search engine riêng).
- "Nguồn thật" được coi là hợp lệ nếu dịch vụ tìm kiếm/AI xác nhận đó là nguồn đã truy xuất được trong quá trình tìm kiếm (không yêu cầu xác minh thủ công bổ sung ngoài phạm vi tính năng này).
- Không có yêu cầu hỗ trợ đa ngôn ngữ ngoài tiếng Việt trong phạm vi tính năng này.
- Không giới hạn cụ thể số lượng cơ hội hiển thị tối đa mỗi nhóm — hiển thị toàn bộ cơ hội có nguồn thật tìm được, tối đa hoá tính hữu ích cho người dùng.
- Tính năng thêm sự kiện vào Google Calendar và các tích hợp Google khác nằm ngoài phạm vi bắt buộc của đặc tả này (được ghi nhận là mở rộng tùy chọn trong tài liệu tham khảo kỹ thuật, không phải yêu cầu chức năng cốt lõi).
- Khoảng tuổi hợp lệ để nhập: 13-100 tuổi. Cận dưới 13 bao trùm học sinh THPT tìm học bổng/chương trình trao đổi sớm; cận trên 100 chỉ để loại các giá trị nhập sai rõ ràng, không giới hạn thực tế đối tượng người cao tuổi tìm chính sách tài chính/phúc lợi.
- Thu thập phản hồi từ người dùng thật (SC-005) là một hoạt động thuộc quy trình ra mắt/nộp bài (ngoài phạm vi các task xây dựng phần mềm trong `tasks.md`), được theo dõi riêng như một bước bắt buộc trước hạn nộp — xem `tasks.md` Phase 6.
