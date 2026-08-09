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
      router.replace("/search");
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
    <main className="min-h-screen bg-canvas px-lg pb-section pt-xxl sm:px-xl">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-xl">
        <header className="flex flex-col items-start gap-sm">
          <h1 className="font-display text-display-lg text-ink sm:text-display-xl">Kết quả cho bạn</h1>
          <span className="rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            Đã dùng {state.vnResult.totalSearchQueriesUsed} lượt search thật để tìm kết quả này
          </span>
        </header>

        <div className="flex flex-col gap-xl" data-tier="vn">
          {state.vnResult.groups.map((group) => (
            <ResultGroup key={group.groupId} group={group} />
          ))}
        </div>

        {!state.globalResult && (
          <ExpandInternationalButton onExpand={handleExpand} loading={expanding} />
        )}

        {expandError && (
          <p role="alert" className="font-sans text-body-sm text-semantic-error">
            {expandError}
          </p>
        )}

        {state.globalResult && (
          <div className="flex flex-col gap-xl border-t border-hairline pt-xl" data-tier="global">
            <h2 className="font-display text-display-md text-ink">Cơ hội quốc tế</h2>
            {state.globalResult.groups.map((group) => (
              <ResultGroup key={`global-${group.groupId}`} group={group} />
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => router.push("/search")}
          className="h-10 self-start rounded-pill border border-hairline-strong bg-transparent px-lg font-sans text-button text-ink transition-colors hover:bg-surface-strong"
        >
          Tìm lại
        </button>
      </div>
    </main>
  );
}
