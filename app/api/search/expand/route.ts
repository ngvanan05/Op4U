import { NextRequest, NextResponse } from "next/server";
import { runSpecialist } from "../../../../lib/agents/specialist";
import { aggregateResults } from "../../../../lib/agents/aggregator";
import { describeGeminiError, getGeminiClient, MissingGeminiKeyError } from "../../../../lib/gemini-client";
import { getTopicGroup, TOPIC_GROUP_IDS } from "../../../../lib/topic-groups";
import { AGE_MAX, AGE_MIN, type SearchProfile, type Tier, type TopicGroupId } from "../../../../lib/types";

export const maxDuration = 60;

interface ExpandRequestBody {
  age?: number;
  province?: string | null;
  description?: string;
  selectedGroups?: string[];
  /** 'global' = mở rộng quốc tế cho các nhóm đã tìm (mặc định, hành vi gốc). 'vn' = tìm thêm 1/nhiều nhóm chưa được Lớp 1 chọn, vẫn ưu tiên Việt Nam. */
  tier?: Tier;
}

function validate(
  body: ExpandRequestBody
): { profile: SearchProfile; selectedGroups: TopicGroupId[]; tier: Tier } | { error: string } {
  const age = Number(body.age);
  if (!Number.isInteger(age) || age < AGE_MIN || age > AGE_MAX) {
    return { error: `Tuổi không hợp lệ. Vui lòng nhập số nguyên từ ${AGE_MIN} đến ${AGE_MAX}.` };
  }
  const description = typeof body.description === "string" ? body.description.trim() : "";
  if (!description) {
    return { error: "Mô tả không được để trống." };
  }
  const tier: Tier = body.tier === "vn" ? "vn" : "global";

  // Nhóm không hỗ trợ Tầng 2 (vd finance-policy — chính sách tài chính chỉ áp dụng trong nước,
  // xem lib/topic-groups.ts) chỉ bị loại khi mở rộng quốc tế; ở Tầng 1, mọi nhóm đều hợp lệ.
  const selectedGroups = (body.selectedGroups ?? []).filter(
    (g): g is TopicGroupId =>
      TOPIC_GROUP_IDS.includes(g as TopicGroupId) &&
      (tier === "vn" || getTopicGroup(g as TopicGroupId).supportsGlobalTier)
  );
  if (selectedGroups.length === 0) {
    return {
      error:
        tier === "global"
          ? "Không có nhóm nào trong lượt tìm kiếm này hỗ trợ mở rộng quốc tế."
          : "Thiếu danh sách nhóm chủ đề để tìm thêm.",
    };
  }

  return {
    profile: { age, province: body.province?.trim() || null, description, clarifyAnswer: null },
    selectedGroups,
    tier,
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
  const { profile, selectedGroups, tier } = validated;

  const apiKey = request.headers.get("x-op4u-gemini-key")?.trim();
  try {
    const client = getGeminiClient(apiKey);
    // Chạy song song Lớp 2 cho các nhóm chỉ định (Tầng 1 hoặc Tầng 2 tùy `tier`),
    // không chạy lại Lớp 1 (Điều phối).
    const specialistResults = await Promise.all(
      selectedGroups.map((groupId) => runSpecialist(groupId, tier, profile, client, Boolean(apiKey)))
    );

    const aggregated = aggregateResults(specialistResults, selectedGroups, tier);
    return NextResponse.json(aggregated);
  } catch (err) {
    return NextResponse.json(
      { status: "error", message: describeGeminiError(err, Boolean(apiKey)) },
      { status: err instanceof MissingGeminiKeyError ? 400 : 500 }
    );
  }
}
