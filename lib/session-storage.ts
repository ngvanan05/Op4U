"use client";

import type { AggregatedResult, SearchProfile, TopicGroupId } from "./types";

/**
 * Cầu nối state đơn giản giữa app/page.tsx và app/results/page.tsx qua
 * sessionStorage của trình duyệt (chỉ tồn tại trong tab hiện tại, mất khi
 * đóng tab — không phải lưu trữ lâu dài, không vi phạm FR-013).
 */
const STORAGE_KEY = "op4u_search_state";
const API_KEY_STORAGE = "op4u_gemini_key";

export function saveGeminiApiKey(value: string): void {
  const key = value.trim();
  if (key) window.sessionStorage.setItem(API_KEY_STORAGE, key);
  else window.sessionStorage.removeItem(API_KEY_STORAGE);
}

export function loadGeminiApiKey(): string {
  return window.sessionStorage.getItem(API_KEY_STORAGE) ?? "";
}

export function searchRequestHeaders(apiKey: string): Headers {
  const headers = new Headers({ "Content-Type": "application/json" });
  const key = apiKey.trim();
  if (key) headers.set("x-op4u-gemini-key", key);
  return headers;
}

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
