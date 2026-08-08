"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ExpandInternationalButton from "../../components/ExpandInternationalButton";
import ResultGroup from "../../components/ResultGroup";
import { loadSearchState, saveSearchState, type StoredSearchState } from "../../lib/session-storage";
import type { AggregatedResult } from "../../lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [state, setState] = useState<StoredSearchState | null>(null);
  const [expanding, setExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);

  useEffect(() => {
    const stored = loadSearchState();
    if (!stored) {
      router.replace("/");
      return;
    }
    setState(stored);
  }, [router]);

  async function handleExpand() {
    if (!state || expanding) return; // tránh gọi trùng lặp khi đang tải (SC-006 / Edge Cases)
    setExpanding(true);
    setExpandError(null);

    try {
      const response = await fetch("/api/search/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...state.profile, selectedGroups: state.selectedGroups }),
      });
      const data: (AggregatedResult & { status: "ok" }) | { status: "error"; message: string } =
        await response.json();

      if (data.status === "error") {
        setExpandError(data.message);
        setExpanding(false);
        return;
      }

      const nextState: StoredSearchState = { ...state, globalResult: data };
      saveSearchState(nextState);
      setState(nextState);
    } catch {
      setExpandError("Không thể kết nối tới máy chủ. Vui lòng thử lại.");
    } finally {
      setExpanding(false);
    }
  }

  if (!state) return null;

  return (
    <main className="results-page">
      <h1>Kết quả cho bạn</h1>
      <p className="results-search-stats">
        Đã dùng {state.vnResult.totalSearchQueriesUsed} lượt search thật để tìm kết quả này.
      </p>

      <div className="results-tier" data-tier="vn">
        {state.vnResult.groups.map((group) => (
          <ResultGroup key={group.groupId} group={group} />
        ))}
      </div>

      {!state.globalResult && (
        <ExpandInternationalButton onExpand={handleExpand} loading={expanding} />
      )}

      {expandError && (
        <p role="alert" className="results-expand-error">
          {expandError}
        </p>
      )}

      {state.globalResult && (
        <div className="results-tier" data-tier="global">
          <h2 className="results-international-heading">🌍 Cơ hội quốc tế</h2>
          {state.globalResult.groups.map((group) => (
            <ResultGroup key={`global-${group.groupId}`} group={group} />
          ))}
        </div>
      )}

      <button type="button" onClick={() => router.push("/")}>
        Tìm lại
      </button>
    </main>
  );
}
