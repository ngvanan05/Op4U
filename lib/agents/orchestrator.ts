import type { GoogleGenAI } from "@google/genai";
import { extractJson, getGeminiClient, ROUTER_MODEL } from "../gemini-client";
import { TOPIC_GROUP_IDS } from "../topic-groups";
import {
  OrchestratorResult,
  SKIP_CLARIFY_OPTION,
  SearchProfile,
  TopicGroupId,
} from "../types";

const MIN_GROUPS = 2;
const MAX_GROUPS = 3;

/** Fallback an toàn nếu Gemini trả về JSON không hợp lệ hoặc rỗng. */
const DEFAULT_GROUPS: TopicGroupId[] = ["scholarship", "career"];

interface RawOrchestratorResponse {
  selectedGroups?: string[];
  needsClarification?: boolean;
  clarifyQuestion?: { text?: string; options?: string[] } | null;
}

function buildOrchestratorPrompt(profile: SearchProfile): string {
  return `Bạn là Agent Điều phối cho Op4U — nền tảng tìm cơ hội (học bổng, việc làm, khởi nghiệp, trao đổi, chính sách tài chính, khóa học miễn phí) cho người trẻ Việt Nam.

6 nhóm chủ đề hợp lệ (dùng đúng các id sau, không được bịa id khác): ${TOPIC_GROUP_IDS.join(", ")}

Hồ sơ người dùng:
- Tuổi: ${profile.age}
- Tỉnh/thành: ${profile.province ?? "(không cung cấp)"}
- Mô tả: "${profile.description}"
${profile.clarifyAnswer ? `- Trả lời câu hỏi làm rõ trước đó: "${profile.clarifyAnswer}"` : ""}

Nhiệm vụ:
1. Chọn ĐÚNG 2 đến 3 nhóm chủ đề liên quan nhất với mô tả của người dùng.
2. Nếu thiếu một thông tin QUAN TRỌNG để tìm kiếm chính xác (ví dụ: đang học hay đã tốt nghiệp, đang đi làm hay thất nghiệp) VÀ người dùng CHƯA cung cấp câu trả lời làm rõ ở trên, hãy đặt "needsClarification": true và tạo ĐÚNG 1 câu hỏi dạng lựa chọn nhanh (3-4 lựa chọn). Lựa chọn cuối cùng LUÔN LUÔN phải là "${SKIP_CLARIFY_OPTION}".
3. Nếu thông tin đã đủ rõ (hoặc người dùng đã trả lời câu hỏi làm rõ), đặt "needsClarification": false và "clarifyQuestion": null.

Trả về DUY NHẤT JSON hợp lệ theo format:
{
  "selectedGroups": ["id1", "id2"],
  "needsClarification": false,
  "clarifyQuestion": null
}`;
}

function clampGroups(groups: TopicGroupId[]): TopicGroupId[] {
  const valid = groups.filter((g): g is TopicGroupId => TOPIC_GROUP_IDS.includes(g as TopicGroupId));
  const deduped = [...new Set(valid)];

  if (deduped.length > MAX_GROUPS) return deduped.slice(0, MAX_GROUPS);
  if (deduped.length < MIN_GROUPS) {
    const fillers = DEFAULT_GROUPS.filter((g) => !deduped.includes(g));
    return [...deduped, ...fillers].slice(0, MIN_GROUPS);
  }
  return deduped;
}

function normalizeClarifyQuestion(
  raw: RawOrchestratorResponse["clarifyQuestion"]
): OrchestratorResult["clarifyQuestion"] {
  if (!raw || !raw.text || !Array.isArray(raw.options) || raw.options.length === 0) {
    return null;
  }
  const options = raw.options.includes(SKIP_CLARIFY_OPTION)
    ? raw.options
    : [...raw.options, SKIP_CLARIFY_OPTION];
  return { text: raw.text, options };
}

export async function runOrchestrator(
  profile: SearchProfile,
  client: GoogleGenAI = getGeminiClient()
): Promise<OrchestratorResult> {
  const response = await client.models.generateContent({
    model: ROUTER_MODEL,
    contents: buildOrchestratorPrompt(profile),
  });

  const text = response.text ?? "";
  const parsed = extractJson<RawOrchestratorResponse>(text);

  if (!parsed) {
    return { selectedGroups: DEFAULT_GROUPS, needsClarification: false, clarifyQuestion: null };
  }

  const selectedGroups = clampGroups((parsed.selectedGroups ?? []) as TopicGroupId[]);
  const clarifyQuestion = normalizeClarifyQuestion(parsed.clarifyQuestion);
  const needsClarification = Boolean(parsed.needsClarification) && clarifyQuestion !== null;

  return { selectedGroups, needsClarification, clarifyQuestion };
}
