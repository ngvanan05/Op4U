import { NextRequest, NextResponse } from "next/server";
import { runSpecialist } from "../../../../lib/agents/specialist";
import { aggregateResults } from "../../../../lib/agents/aggregator";
import { getTopicGroup, TOPIC_GROUP_IDS } from "../../../../lib/topic-groups";
import { AGE_MAX, AGE_MIN, type SearchProfile, type TopicGroupId } from "../../../../lib/types";

interface ExpandRequestBody {
  age?: number;
  province?: string | null;
  description?: string;
  selectedGroups?: string[];
}

function validate(
  body: ExpandRequestBody
): { profile: SearchProfile; selectedGroups: TopicGroupId[] } | { error: string } {
  const age = Number(body.age);
  if (!Number.isInteger(age) || age < AGE_MIN || age > AGE_MAX) {
    return { error: `Tuổi không hợp lệ. Vui lòng nhập số nguyên từ ${AGE_MIN} đến ${AGE_MAX}.` };
  }
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description) {
    return { error: "Mô tả không được để trống." };
  }
  // Nhóm không hỗ trợ Tầng 2 (vd finance-policy — chính sách tài chính chỉ áp dụng trong nước,
  // xem lib/topic-groups.ts) bị loại ngay ở đây, không gọi specialist cho nhóm đó.
  const selectedGroups = (body.selectedGroups ?? []).filter(
    (g): g is TopicGroupId => TOPIC_GROUP_IDS.includes(g as TopicGroupId) && getTopicGroup(g as TopicGroupId).supportsGlobalTier
  );
  if (selectedGroups.length === 0) {
    return { error: "Không có nhóm nào trong lượt tìm kiếm này hỗ trợ mở rộng quốc tế." };
  }

  return {
    profile: { age, province: body.province?.trim() || null, description, clarifyAnswer: null },
    selectedGroups,
  };
}

export async function POST(request: NextRequest) {
  let body: ExpandRequestBody;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ status: "error", message: "Request body không hợp lệ." }, { status: 400 });
  }

  const validated = validate(body);
  if ("error" in validated) {
    return NextResponse.json({ status: "error", message: validated.error }, { status: 400 });
  }
  const { profile, selectedGroups } = validated;

  try {
    // Chạy song song Lớp 2 cho Tầng 2 (quốc tế) — dùng lại đúng các nhóm đã
    // chọn ở Tầng 1, không chạy lại Lớp 1 (Điều phối).
    const specialistResults = await Promise.all(
      selectedGroups.map((groupId) => runSpecialist(groupId, "global", profile))
    );

    const aggregated = aggregateResults(specialistResults, selectedGroups, "global");
    return NextResponse.json(aggregated);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Lỗi hệ thống không xác định.";
    return NextResponse.json({ status: "error", message }, { status: 500 });
  }
}
