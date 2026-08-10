"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ExpandInternationalButton from "../../components/ExpandInternationalButton";
import MoreTopicGroups from "../../components/MoreTopicGroups";
import ResultGroup from "../../components/ResultGroup";
import ScrollReveal from "../../components/ScrollReveal";
import { loadSearchState, saveSearchState, type StoredSearchState } from "../../lib/session-storage";
import { TOPIC_GROUPS } from "../../lib/topic-groups";
import type { AggregatedResult, TopicGroupId } from "../../lib/types";

export default function ResultsPage() {
  const router = useRouter();
  const [state, setState] = useState<StoredSearchState | null>(null);
  const [expanding, setExpanding] = useState(false);
  const [expandError, setExpandError] = useState<string | null>(null);
  const [addingGroups, setAddingGroups] = useState<Set<TopicGroupId>>(new Set());
  const [addGroupError, setAddGroupError] = useState<string | null>(null);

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
        body: JSON.stringify({ ...state.profile, selectedGroups: state.selectedGroups, tier: "global" }),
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
      setExpandError("Op4U đang gặp trục trặc khi tìm kiếm. Vui lòng thử lại sau ít phút.");
    } finally {
      setExpanding(false);
    }
  }

  async function handleAddGroup(groupId: TopicGroupId) {
    if (!state || addingGroups.has(groupId) || state.selectedGroups.includes(groupId)) return;

    setAddingGroups((prev) => new Set(prev).add(groupId));
    setAddGroupError(null);

    try {
      const response = await fetch("/api/search/expand", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...state.profile, selectedGroups: [groupId], tier: "vn" }),
      });
      const data: (AggregatedResult & { status: "ok" }) | { status: "error"; message: string } =
        await response.json();

      if (data.status === "error") {
        setAddGroupError(data.message);
        return;
      }

      setState((current) => {
        if (!current) return current;
        const nextState: StoredSearchState = {
          ...current,
          selectedGroups: [...current.selectedGroups, groupId],
          vnResult: {
            ...current.vnResult,
            groups: [...current.vnResult.groups, ...data.groups],
            totalSearchQueriesUsed: current.vnResult.totalSearchQueriesUsed + data.totalSearchQueriesUsed,
          },
        };
        saveSearchState(nextState);
        return nextState;
      });
    } catch {
      setAddGroupError("Op4U đang gặp trục trặc khi tìm kiếm. Vui lòng thử lại sau ít phút.");
    } finally {
      setAddingGroups((prev) => {
        const next = new Set(prev);
        next.delete(groupId);
        return next;
      });
    }
  }

  if (!state) return null;

  const notSearchedGroups = TOPIC_GROUPS.filter((g) => !state.selectedGroups.includes(g.id));

  return (
    <main className="min-h-screen bg-canvas px-lg pb-section pt-xxl sm:px-xl">
      <div className="mx-auto flex max-w-[1200px] flex-col gap-xl">
        <header className="flex flex-col items-start gap-sm">
          <h1 className="font-display text-display-lg text-ink sm:text-display-xl">
            Cơ hội Op4U tìm được cho bạn
          </h1>
          <span className="rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            Đã dùng {state.vnResult.totalSearchQueriesUsed} lượt tìm kiếm thật để có kết quả này
          </span>
          <p className="font-sans text-body-sm text-muted">
            Mọi cơ hội bên dưới đều dẫn nguồn thật — hãy tự kiểm tra chi tiết trước khi nộp hồ sơ.
          </p>
        </header>

        <div className="flex flex-col gap-xl" data-tier="vn">
          {state.vnResult.groups.map((group, index) => (
            <ScrollReveal key={group.groupId} delay={Math.min(index, 5) * 70}>
              <ResultGroup group={group} />
            </ScrollReveal>
          ))}
        </div>

        <MoreTopicGroups groups={notSearchedGroups} loadingGroups={addingGroups} onAdd={handleAddGroup} />

        {addGroupError && (
          <p role="alert" className="font-sans text-body-sm text-semantic-error">
            {addGroupError}
          </p>
        )}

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
            {state.globalResult.groups.map((group, index) => (
              <ScrollReveal key={`global-${group.groupId}`} delay={Math.min(index, 5) * 70}>
                <ResultGroup group={group} />
              </ScrollReveal>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={() => router.push("/search")}
          className="h-10 self-start rounded-pill border border-hairline-strong bg-transparent px-lg font-sans text-button text-ink transition-all duration-200 hover:bg-surface-strong active:scale-[0.98]"
        >
          Tìm lại
        </button>
      </div>
    </main>
  );
}
