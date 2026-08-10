import { SKIP_CLARIFY_OPTION, type SearchProfile, type Tier, type TopicGroup, type TopicGroupId } from "./types";

interface GroupDefinition {
  id: TopicGroupId;
  label: string;
  supportsGlobalTier: boolean;
  /** Mô tả phạm vi tìm kiếm ở Tầng 1 — ưu tiên Việt Nam. */
  vnScope: string;
  /** Mô tả phạm vi tìm kiếm ở Tầng 2 — mở rộng quốc tế (bỏ qua nếu supportsGlobalTier=false). */
  globalScope: string;
}

const GROUP_DEFINITIONS: GroupDefinition[] = [
  {
    id: "scholarship",
    label: "🎓 Học bổng & Giáo dục",
    supportsGlobalTier: true,
    vnScope:
      "học bổng ƯU TIÊN tại Việt Nam hoặc dành riêng cho công dân Việt Nam (kể cả suất Việt Nam trong chương trình quốc tế)",
    globalScope: "học bổng TOÀN CẦU, không giới hạn quốc tịch Việt Nam (vd Fulbright, Chevening, DAAD, MEXT...)",
  },
  {
    id: "career",
    label: "💼 Nghề nghiệp & Thực tập",
    supportsGlobalTier: true,
    vnScope:
      "cơ hội việc làm/thực tập tại Việt Nam, hoặc chương trình quốc tế có tuyển người Việt",
    globalScope: "cơ hội việc làm/thực tập quốc tế nói chung, không giới hạn quốc tịch",
  },
  {
    id: "startup",
    label: "🚀 Khởi nghiệp & Tài trợ",
    supportsGlobalTier: true,
    vnScope: "quỹ đầu tư/chương trình hỗ trợ khởi nghiệp tại Việt Nam (ưu tiên theo tỉnh/thành nếu người dùng cung cấp)",
    globalScope: "quỹ đầu tư/accelerator khởi nghiệp quốc tế",
  },
  {
    id: "exchange",
    label: "🌏 Trao đổi thanh niên & Lãnh đạo trẻ",
    supportsGlobalTier: true,
    vnScope: "suất trao đổi/lãnh đạo trẻ dành riêng cho công dân Việt Nam (vd YSEALI, chương trình ASEAN...)",
    globalScope: "chương trình trao đổi/lãnh đạo trẻ mở toàn cầu, không giới hạn quốc tịch",
  },
  {
    id: "finance-policy",
    label: "🏛️ Chính sách hỗ trợ trong nước",
    supportsGlobalTier: false,
    vnScope:
      "chính sách hỗ trợ tài chính/phúc lợi 100% trong nước Việt Nam (theo tỉnh/thành nếu người dùng cung cấp). ĐẶC BIỆT QUAN TRỌNG: đây là nhóm nhạy cảm nhất, chỉ liệt kê thông tin có nguồn chính thức rõ ràng (cổng thông tin chính phủ, bộ ngành, báo chí uy tín) — thà thiếu còn hơn sai",
    globalScope: "", // không áp dụng — nhóm này không có Tầng 2
  },
  {
    id: "free-course",
    label: "📚 Khóa học & Chứng chỉ miễn phí",
    supportsGlobalTier: true,
    vnScope: "khóa học/chứng chỉ miễn phí bằng tiếng Việt hoặc do tổ chức tại Việt Nam cung cấp",
    globalScope: "khóa học/chứng chỉ miễn phí quốc tế (MOOC) mở cho mọi quốc tịch",
  },
];

function profileContext(profile: SearchProfile): string {
  const parts = [`Tuổi: ${profile.age}`];
  if (profile.province) parts.push(`Tỉnh/thành: ${profile.province}`);
  parts.push(`Mô tả của người dùng: "${profile.description}"`);
  if (profile.clarifyAnswer && profile.clarifyAnswer !== SKIP_CLARIFY_OPTION) {
    parts.push(`Thông tin làm rõ thêm: "${profile.clarifyAnswer}"`);
  }
  return parts.join("\n");
}

function buildSpecialistPrompt(def: GroupDefinition, profile: SearchProfile, tier: Tier): string {
  const scope = tier === "vn" ? def.vnScope : def.globalScope;
  return `Bạn là chuyên gia tìm kiếm "${def.label}" cho người dùng Việt Nam trẻ tuổi.

Hồ sơ người dùng:
${profileContext(profile)}

Nhiệm vụ: Dùng Google Search để tìm ${scope}, phù hợp nhất với hồ sơ trên. Tìm bằng cả từ khóa tiếng Việt lẫn tiếng Anh nếu cần.

QUY TẮC BẮT BUỘC:
- CHỈ liệt kê thông tin có nguồn thật tìm được qua search — TUYỆT ĐỐI không bịa đặt, không suy diễn thông tin không có trong kết quả search.
- Với mỗi cơ hội, giải thích ngắn gọn TẠI SAO nó phù hợp với hồ sơ người dùng (dùng cho trường "matchReason" — đây là ghi chú nội bộ, không phải câu hiển thị cuối cùng cho người dùng).
- KHÔNG dùng ngôn ngữ khẳng định chắc chắn "đủ điều kiện" trong bất kỳ trường text nào.
- "deadline": CHỈ điền nếu nguồn nêu RÕ hạn nộp/hạn chót cụ thể (ngày tháng hoặc "còn X ngày"). Nếu nguồn không đề cập hoặc không chắc chắn, để null — TUYỆT ĐỐI không tự đoán hay ước lượng ngày.
- "deadlineDate": CHỈ điền nếu nguồn nêu ngày tháng NĂM CỤ THỂ, RÕ RÀNG (vd "30/9/2026") — viết dạng YYYY-MM-DD (vd "2026-09-30"). Nếu nguồn chỉ nói tương đối ("còn 12 ngày", "sắp hết hạn") hoặc không có năm cụ thể, để null — TUYỆT ĐỐI không tự tính toán hay suy đoán ngày tuyệt đối từ mô tả tương đối.
- "requiredDocuments": CHỈ liệt kê giấy tờ/hồ sơ cần chuẩn bị nếu nguồn có đề cập rõ ràng. Nếu nguồn không nêu, để mảng rỗng [] — không suy đoán giấy tờ "thường cần".

Trả về DUY NHẤT một JSON hợp lệ theo đúng format sau (không thêm text nào khác ngoài JSON):
{
  "opportunities": [
    {
      "id": "chuoi-id-duy-nhat",
      "title": "Tên cơ hội",
      "description": "Mô tả ngắn gọn",
      "matchReason": "Lý do phù hợp với hồ sơ người dùng (ghi chú nội bộ)",
      "deadline": "Hạn chót tìm được, vd 'Hạn chót: 30/9/2026', hoặc null nếu nguồn không nêu",
      "deadlineDate": "Ngày ISO YYYY-MM-DD nếu nguồn nêu ngày cụ thể, hoặc null",
      "requiredDocuments": ["Giấy tờ tìm được trong nguồn, để mảng rỗng [] nếu không có"]
    }
  ]
}

Nếu không tìm được cơ hội nào phù hợp có nguồn thật, trả về "opportunities": [].`;
}

export const TOPIC_GROUPS: TopicGroup[] = GROUP_DEFINITIONS.map((def) => ({
  id: def.id,
  label: def.label,
  supportsGlobalTier: def.supportsGlobalTier,
  buildPrompt: (profile, tier) => buildSpecialistPrompt(def, profile, tier),
}));

export function getTopicGroup(id: TopicGroupId): TopicGroup {
  const group = TOPIC_GROUPS.find((g) => g.id === id);
  if (!group) throw new Error(`Nhóm chủ đề không hợp lệ: ${id}`);
  return group;
}

export const TOPIC_GROUP_IDS: TopicGroupId[] = TOPIC_GROUPS.map((g) => g.id);
