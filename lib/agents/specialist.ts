import type { GoogleGenAI } from "@google/genai";
import { describeGeminiError, extractJson, getGeminiClient, SPECIALIST_MODEL } from "../gemini-client";
import { getTopicGroup } from "../topic-groups";
import type { OpportunitySource, RawOpportunity, SearchProfile, SpecialistResult, Tier, TopicGroupId } from "../types";

export interface RawSpecialistOpportunity {
  id?: string;
  title?: string;
  description?: string;
  matchReason?: string;
  deadline?: string | null;
  deadlineDate?: string | null;
  requiredDocuments?: string[];
}

interface RawSpecialistResponse {
  opportunities?: RawSpecialistOpportunity[];
}

export interface GroundingChunk {
  web?: { uri?: string; title?: string };
}

export interface GroundingSupport {
  segment?: { startIndex?: number; endIndex?: number };
  groundingChunkIndices?: number[];
}

export interface GroundingMetadata {
  groundingChunks?: GroundingChunk[];
  groundingSupports?: GroundingSupport[];
  webSearchQueries?: string[];
}

/**
 * Kiểm tra deadlineDate đúng format YYYY-MM-DD VÀ là ngày lịch thật (không
 * chấp nhận "2026-02-30"). Gemini đôi khi trả sai format dù đã dặn rõ —
 * không parse liều, sai format/ngày ảo thì coi như null (không hiện nút
 * Thêm vào Google Calendar) thay vì tạo link với ngày sai.
 */
function isValidIsoDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(Date.UTC(year, month - 1, day));
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
}

/** Chỉ chấp nhận http(s) — phòng thủ chiều sâu trước khi url được render thành href trong UI. */
function isSafeHttpUrl(url: string): boolean {
  try {
    const parsed = new URL(url);
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

function chunksToSources(chunks: GroundingChunk[], indices: number[]): OpportunitySource[] {
  const sources: OpportunitySource[] = [];
  for (const i of indices) {
    const web = chunks[i]?.web;
    if (web?.uri && isSafeHttpUrl(web.uri)) {
      sources.push({ title: web.title || web.uri, url: web.uri });
    }
  }
  return sources;
}

interface AnchorRange {
  start: number;
  end: number;
}

/**
 * Định vị vị trí thật của từng cơ hội trong responseText, tìm kiếm TUẦN TỰ
 * (mỗi lần tìm bắt đầu từ cuối vị trí tìm được trước đó, không phải luôn từ
 * đầu chuỗi). Bắt buộc phải làm vậy vì nhiều cơ hội có thể trùng/gần giống
 * tiêu đề, và JSON trả về liệt kê chúng theo đúng thứ tự trong mảng — tìm
 * luôn từ đầu chuỗi sẽ khiến mọi cơ hội cùng khớp vào 1 vị trí sớm nhất.
 */
function locateAnchors(raw: RawSpecialistOpportunity[], responseText: string): AnchorRange[] {
  let searchFrom = 0;
  return raw.map((opp) => {
    const anchor = opp.title || opp.description || "";
    if (!anchor) return { start: -1, end: -1 };
    const start = responseText.indexOf(anchor, searchFrom);
    if (start === -1) return { start: -1, end: -1 };
    const end = start + anchor.length;
    searchFrom = end;
    return { start, end };
  });
}

/**
 * Với mỗi cơ hội thô, tìm các groundingSupports có đoạn text (segment) nằm
 * trong vùng chứa title/description của cơ hội đó trong response text gốc,
 * rồi gộp các nguồn (groundingChunks) mà các đoạn đó dẫn chiếu tới.
 *
 * Vùng tìm kiếm (window) BẮT BUỘC bị cắt tại ranh giới của cơ hội liền kề
 * (trước/sau) — nếu không, khi 2 cơ hội nằm gần nhau trong JSON, cửa sổ dung
 * sai của cơ hội này dễ chồng lấn sang grounding segment thuộc về cơ hội bên
 * cạnh, gây gán NHẦM nguồn cho nội dung không liên quan (bug đã xảy ra trên
 * demo thật — thẻ học bổng A hiển thị nguồn thực ra thuộc về thẻ B).
 *
 * Nếu không xác định được đoạn nào backing cho cơ hội này → sources rỗng,
 * và Citation Gate (lib/citation-gate.ts) sẽ loại bỏ nó — "thà thiếu còn hơn sai".
 */
export function attachSources(
  raw: RawSpecialistOpportunity[],
  responseText: string,
  metadata: GroundingMetadata | undefined
): RawOpportunity[] {
  const chunks = metadata?.groundingChunks ?? [];
  const supports = metadata?.groundingSupports ?? [];
  const anchors = locateAnchors(raw, responseText);
  const MARGIN = 200;

  return raw.map((opp, index) => {
    const id = opp.id || `opp_${index}`;
    const title = opp.title || "";
    const description = opp.description || "";

    let sources: OpportunitySource[] = [];
    const { start: anchorPos, end: anchorEnd } = anchors[index];

    if (anchorPos >= 0) {
      const prevEnd = index > 0 ? anchors[index - 1].end : -1;
      const nextStart = index < anchors.length - 1 ? anchors[index + 1].start : -1;
      // Cửa sổ nới rộng ±MARGIN nhưng KHÔNG BAO GIỜ lấn qua vị trí thật của
      // cơ hội liền kề — đảm bảo 2 cơ hội cạnh nhau không thể chia sẻ cùng
      // 1 vùng tìm kiếm nguồn.
      const windowStart = prevEnd >= 0 ? Math.max(anchorPos - MARGIN, prevEnd) : anchorPos - MARGIN;
      const windowEnd = nextStart >= 0 ? Math.min(anchorEnd + MARGIN, nextStart) : anchorEnd + MARGIN;

      const overlapping = supports.filter((s) => {
        const start = s.segment?.startIndex ?? -1;
        const end = s.segment?.endIndex ?? -1;
        return start >= 0 && end >= 0 && start < windowEnd && end > windowStart;
      });
      const chunkIndices = [...new Set(overlapping.flatMap((s) => s.groundingChunkIndices ?? []))];
      sources = chunksToSources(chunks, chunkIndices);
    }

    // Fallback: nếu không match được đoạn cụ thể nhưng đây là group chỉ có 1
    // cơ hội và có grounding chunks, gán toàn bộ chunks (trường hợp phổ biến
    // khi Gemini chỉ search rất tập trung cho 1 kết quả duy nhất). An toàn vì
    // chỉ có đúng 1 cơ hội nên không có chuyện chia nhầm nguồn cho cơ hội khác.
    if (sources.length === 0 && raw.length === 1 && chunks.length > 0) {
      sources = chunksToSources(
        chunks,
        chunks.map((_, i) => i)
      );
    }

    const deadline = typeof opp.deadline === "string" && opp.deadline.trim() ? opp.deadline.trim() : null;
    const deadlineDate =
      typeof opp.deadlineDate === "string" && isValidIsoDate(opp.deadlineDate.trim())
        ? opp.deadlineDate.trim()
        : null;
    const requiredDocuments = Array.isArray(opp.requiredDocuments)
      ? opp.requiredDocuments.filter((doc): doc is string => typeof doc === "string" && doc.trim().length > 0)
      : [];

    return { id, title, description, sources, deadline, deadlineDate, requiredDocuments };
  });
}

export async function runSpecialist(
  groupId: TopicGroupId,
  tier: Tier,
  profile: SearchProfile,
  client?: GoogleGenAI,
  usesPersonalKey = false
): Promise<SpecialistResult> {
  const group = getTopicGroup(groupId);

  if (tier === "global" && !group.supportsGlobalTier) {
    return { groupId, tier, rawOpportunities: [], searchQueriesUsed: [] };
  }

  try {
    const response = await (client ?? getGeminiClient()).models.generateContent({
      model: SPECIALIST_MODEL,
      contents: group.buildPrompt(profile, tier),
      config: {
        tools: [{ googleSearch: {} }],
      },
    });

    const text = response.text ?? "";
    const metadata = response.candidates?.[0]?.groundingMetadata as GroundingMetadata | undefined;
    const parsed = extractJson<RawSpecialistResponse>(text);
    const rawOpportunities = attachSources(parsed?.opportunities ?? [], text, metadata);

    return {
      groupId,
      tier,
      rawOpportunities,
      searchQueriesUsed: metadata?.webSearchQueries ?? [],
    };
  } catch (err) {
    return {
      groupId,
      tier,
      rawOpportunities: [],
      searchQueriesUsed: [],
      error: describeGeminiError(err, usesPersonalKey),
    };
  }
}
