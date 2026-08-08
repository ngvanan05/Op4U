"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ResultGroup from "../../components/ResultGroup";
import { loadSearchState, type StoredSearchState } from "../../lib/session-storage";

export default function ResultsPage() {
  const router = useRouter();
  const [state, setState] = useState<StoredSearchState | null>(null);

  useEffect(() => {
    const stored = loadSearchState();
    if (!stored) {
      router.replace("/");
      return;
    }
    setState(stored);
  }, [router]);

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
