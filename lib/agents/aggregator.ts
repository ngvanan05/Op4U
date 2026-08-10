import { applyCitationGate } from "../citation-gate";
import { getTopicGroup } from "../topic-groups";
import { stripEmoji } from "../topic-label";
import type { AggregatedResult, Opportunity, ResultGroup, SpecialistResult, Tier, TopicGroupId } from "../types";

/**
 * Template cố định cho matchNote — KHÔNG dùng text tự do từ Gemini (FR-009,
 * SC-003). Đảm bảo 100% kết quả hiển thị luôn dùng đúng ngôn ngữ mềm bắt
 * buộc, không phụ thuộc vào việc LLM có tuân thủ prompt hay không.
 */
function buildMatchNote(sourceTitle: string): string {
  return `Đây là cơ hội có khả năng phù hợp, dựa trên ${sourceTitle} — bạn nên tự kiểm tra chi tiết trước khi nộp hồ sơ.`;
}

function toOpportunities(result: SpecialistResult): Opportunity[] {
  return result.rawOpportunities.map((raw) => ({
    id: raw.id,
    groupId: result.groupId,
    tier: result.tier,
    title: raw.title,
    description: raw.description,
    matchNote: buildMatchNote(raw.sources[0]?.title ?? "nguồn tìm được"),
    sources: raw.sources,
    deadline: raw.deadline,
    deadlineDate: raw.deadlineDate,
    requiredDocuments: raw.requiredDocuments,
  }));
}

function rankOpportunities(opportunities: Opportunity[]): Opportunity[] {
  // Xếp hạng đơn giản: cơ hội có nhiều nguồn dẫn chứng hơn được coi là đáng
  // tin hơn, giữ nguyên thứ tự tương đối khi bằng nhau (Gemini đã sắp theo
  // độ liên quan trong lượt search của nó).
  return [...opportunities].sort((a, b) => b.sources.length - a.sources.length);
}

export function aggregateResults(
  specialistResults: SpecialistResult[],
  selectedGroups: TopicGroupId[],
  tier: Tier
): AggregatedResult {
  const groups: ResultGroup[] = specialistResults.map((result) => {
    const group = getTopicGroup(result.groupId);
    const opportunities = rankOpportunities(applyCitationGate(toOpportunities(result)));
    return {
      groupId: result.groupId,
      label: stripEmoji(group.label),
      opportunities,
      searchQueries: result.searchQueriesUsed,
      ...(result.error ? { error: result.error } : {}),
    };
  });

  const totalSearchQueriesUsed = specialistResults.reduce(
    (sum, r) => sum + r.searchQueriesUsed.length,
    0
  );

  return {
    status: "ok",
    tier,
    selectedGroups,
    groups,
    totalSearchQueriesUsed,
  };
}
