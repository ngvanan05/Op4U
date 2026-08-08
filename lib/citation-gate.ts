import type { Opportunity } from "./types";

/**
 * Citation Gate (FR-007, SC-002): loại bỏ mọi cơ hội không có ít nhất 1 nguồn
 * dẫn chứng thật. Bắt buộc áp dụng trước khi trả kết quả cho client — không
 * được bỏ qua trong bất kỳ luồng nào (Tầng 1 lẫn Tầng 2).
 */
export function applyCitationGate(opportunities: Opportunity[]): Opportunity[] {
  return opportunities.filter((opp) => Array.isArray(opp.sources) && opp.sources.length > 0);
}
