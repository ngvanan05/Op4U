"use client";

import type { AggregatedResult, SearchProfile, TopicGroupId } from "./types";

/**
 * Cầu nối state đơn giản giữa app/page.tsx và app/results/page.tsx qua
 * sessionStorage của trình duyệt (chỉ tồn tại trong tab hiện tại, mất khi
 * đóng tab — không phải lưu trữ lâu dài, không vi phạm FR-013).
 */
const STORAGE_KEY = "op4u_search_state";

export interface StoredSearchState {
  profile: Pick<SearchProfile, "age" | "province" | "description">;
  selectedGroups: TopicGroupId[];
  vnResult: AggregatedResult;
  globalResult: AggregatedResult | null;
}

export function saveSearchState(state: StoredSearchState): void {
  if (typeof window === "undefined") return;
  window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

export function loadSearchState(): StoredSearchState | null {
  if (typeof window === "undefined") return null;
  const raw = window.sessionStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as StoredSearchState;
  } catch {
    return null;
  }
}

export function updateGlobalResult(globalResult: AggregatedResult): void {
  const current = loadSearchState();
  if (!current) return;
  saveSearchState({ ...current, globalResult });
}
