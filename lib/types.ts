export type TopicGroupId =
  | "scholarship"
  | "career"
  | "startup"
  | "exchange"
  | "finance-policy"
  | "free-course";

export type Tier = "vn" | "global";

export interface SearchProfile {
  age: number;
  province: string | null;
  description: string;
  clarifyAnswer: string | null;
}

export interface TopicGroup {
  id: TopicGroupId;
  label: string;
  /** Nhóm E (finance-policy) không có Tầng 2 theo spec (mục 3) — chỉ áp dụng trong nước. */
  supportsGlobalTier: boolean;
  buildPrompt: (profile: SearchProfile, tier: Tier) => string;
}

export interface ClarifyQuestion {
  text: string;
  options: string[];
}

export interface OrchestratorResult {
  selectedGroups: TopicGroupId[];
  needsClarification: boolean;
  clarifyQuestion: ClarifyQuestion | null;
}

export interface OpportunitySource {
  title: string;
  url: string;
}

export interface Opportunity {
  id: string;
  groupId: TopicGroupId;
  tier: Tier;
  title: string;
  description: string;
  matchNote: string;
  sources: OpportunitySource[];
}

/** Cơ hội thô trước khi qua citation gate — matchReason là ghi chú nội bộ dùng để build matchNote, không hiển thị trực tiếp cho người dùng (xem lib/agents/aggregator.ts). */
export interface RawOpportunity {
  id: string;
  title: string;
  description: string;
  sources: OpportunitySource[];
}

export interface SpecialistResult {
  groupId: TopicGroupId;
  tier: Tier;
  rawOpportunities: RawOpportunity[];
  searchQueriesUsed: string[];
  error?: string;
}

export interface ResultGroup {
  groupId: TopicGroupId;
  label: string;
  opportunities: Opportunity[];
  error?: string;
}

export interface AggregatedResult {
  status: "ok";
  tier: Tier;
  selectedGroups: TopicGroupId[];
  groups: ResultGroup[];
  totalSearchQueriesUsed: number;
}

export interface NeedsClarificationResult {
  status: "needs_clarification";
  question: ClarifyQuestion;
}

export interface ErrorResult {
  status: "error";
  message: string;
}

export const AGE_MIN = 13;
export const AGE_MAX = 100;

export const SKIP_CLARIFY_OPTION = "Bỏ qua, tìm luôn";
