"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ExpandInternationalButton from "../../components/ExpandInternationalButton";
import GradientOrb from "../../components/GradientOrb";
import MoreTopicGroups from "../../components/MoreTopicGroups";
import ResultGroup from "../../components/ResultGroup";
import ScrollReveal from "../../components/ScrollReveal";
import { loadGeminiApiKey, loadSearchState, saveSearchState, searchRequestHeaders, type StoredSearchState } from "../../lib/session-storage";
import { TOPIC_GROUPS } from "../../lib/topic-groups";
import type { AggregatedResult, TopicGroupId } from "../../lib/types";

/**
 * Trả về thông báo lỗi chung nếu MỌI nhóm đều lỗi (điển hình: hết quota
 * Gemini trong ngày), ngược lại trả null.
 *
 * Khi mọi nhóm cùng hỏng vì một nguyên nhân, lặp lại đúng một câu ở từng
 * nhóm vừa thừa vừa gây hoang mang — người dùng phải đọc cùng một thứ N lần.
 * Trường hợp chỉ vài nhóm hỏng thì vẫn phải báo tại chỗ, vì lúc đó việc biết
 * CHÍNH XÁC nhóm nào hỏng mới là thông tin có ích.
 */
function findSharedError(groups: { error?: string }[]): string | null {
  if (groups.length === 0) return null;
  return groups.every((g) => Boolean(g.error)) ? groups[0].error ?? null : null;
}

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
        headers: searchRequestHeaders(loadGeminiApiKey()),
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
        headers: searchRequestHeaders(loadGeminiApiKey()),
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

  const vnGroups = state.vnResult.groups;
  const sharedError = findSharedError(vnGroups);
  const globalSharedError = findSharedError(state.globalResult?.groups ?? []);
  const hasAnyOpportunity = vnGroups.some((g) => g.opportunities.length > 0);

  return (
    <main className="relative isolate min-h-screen overflow-hidden bg-canvas px-lg pb-section pt-xxl sm:px-xl">
      {/*
        Orb nhạt hơn hẳn landing (opacity 30 thay vì 50-80): đây là trang để
        ĐỌC hàng chục thẻ kết quả, màu chỉ nên đủ để không lạc lõng với các
        trang khác, không được cạnh tranh sự chú ý với nội dung.
      */}
      <GradientOrb
        tone="mint"
        drift="a"
        opacityClassName="opacity-30"
        className="left-[-12%] top-[-8%] h-[420px] w-[420px]"
      />
      <GradientOrb
        tone="lavender"
        drift="c"
        opacityClassName="opacity-30"
        className="bottom-[-5%] right-[-12%] h-[460px] w-[460px]"
      />

      <div className="relative mx-auto flex max-w-[1200px] flex-col gap-xl">
        <header className="flex flex-col items-start gap-sm">
          <h1 className="font-display text-display-lg text-ink sm:text-display-xl">
            Cơ hội Op4U tìm được cho bạn
          </h1>
          {/*
            Badge minh bạch chỉ có ý nghĩa khi thật sự đã search. Hiện "Đã
            dùng 0 lượt tìm kiếm thật" là khoe một con số rỗng — phản tác dụng
            đúng ở chỗ đáng ra phải tạo niềm tin.
          */}
          {state.vnResult.totalSearchQueriesUsed > 0 && (
            <span className="rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
              Đã dùng {state.vnResult.totalSearchQueriesUsed} lượt tìm kiếm thật để có kết quả này
            </span>
          )}
          {hasAnyOpportunity && (
            <p className="font-sans text-body-sm text-muted">
              Mọi cơ hội bên dưới đều dẫn nguồn thật — hãy tự kiểm tra chi tiết trước khi nộp hồ sơ.
            </p>
          )}
        </header>

        {sharedError && (
          <p
            role="alert"
            className="rounded-xl border border-hairline bg-canvas-soft px-lg py-base font-sans text-body-md text-body"
          >
            {sharedError}
          </p>
        )}

        {/*
          Khi mọi nhóm cùng lỗi, KHÔNG render danh sách nhóm nữa — chỉ còn
          thông báo gộp ở trên.

          Không được chỉ gỡ `error` rồi vẫn render: lúc đó ResultGroup rơi vào
          nhánh danh sách rỗng và hiện "Op4U chưa tìm thấy nguồn đủ tin cậy
          cho nhóm này" — câu đó SAI, vì Op4U chưa hề tìm (hết quota). Hiện
          tên nhóm với một lời giải thích sai còn tệ hơn là không hiện gì.
        */}
        {!sharedError && (
          <div className="flex flex-col gap-xl" data-tier="vn">
            {vnGroups.map((group, index) => (
              <ScrollReveal key={group.groupId} delay={Math.min(index, 5) * 70}>
                <ResultGroup group={group} />
              </ScrollReveal>
            ))}
          </div>
        )}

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
            {globalSharedError ? (
              <p
                role="alert"
                className="rounded-xl border border-hairline bg-canvas-soft px-lg py-base font-sans text-body-md text-body"
              >
                {globalSharedError}
              </p>
            ) : (
              state.globalResult.groups.map((group, index) => (
                <ScrollReveal key={`global-${group.groupId}`} delay={Math.min(index, 5) * 70}>
                  <ResultGroup group={group} />
                </ScrollReveal>
              ))
            )}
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
