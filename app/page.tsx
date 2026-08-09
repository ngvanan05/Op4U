"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import ClarifyQuestion from "../components/ClarifyQuestion";
import GradientOrb from "../components/GradientOrb";
import SearchForm, { type SearchFormValues } from "../components/SearchForm";
import SearchProgress from "../components/SearchProgress";
import { saveSearchState } from "../lib/session-storage";
import type { AggregatedResult, ClarifyQuestion as ClarifyQuestionType, TopicGroupId } from "../lib/types";

type SearchApiResponse =
  | (AggregatedResult & { status: "ok" })
  | { status: "needs_clarification"; question: ClarifyQuestionType }
  | { status: "error"; message: string };

export default function HomePage() {
  const router = useRouter();
  const [profile, setProfile] = useState<SearchFormValues | null>(null);
  const [clarifyQuestion, setClarifyQuestion] = useState<ClarifyQuestionType | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<TopicGroupId[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function runSearch(values: SearchFormValues, clarifyAnswer: string | null) {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...values, clarifyAnswer }),
      });
      const data: SearchApiResponse = await response.json();

      if (data.status === "error") {
        setError(data.message);
        setLoading(false);
        return;
      }

      if (data.status === "needs_clarification") {
        setClarifyQuestion(data.question);
        setLoading(false);
        return;
      }

      // status === "ok"
      setClarifyQuestion(null);
      setSelectedGroups(data.selectedGroups);
      saveSearchState({
        profile: values,
        selectedGroups: data.selectedGroups,
        vnResult: data,
        globalResult: null,
      });
      router.push("/results");
    } catch {
      setError("Không thể kết nối tới máy chủ. Vui lòng thử lại.");
      setLoading(false);
    }
  }

  function handleFormSubmit(values: SearchFormValues) {
    setProfile(values);
    setSelectedGroups([]);
    void runSearch(values, null);
  }

  function handleClarifyAnswer(answer: string) {
    if (!profile) return;
    void runSearch(profile, answer);
  }

  return (
    <main className="min-h-screen bg-canvas">
      <section className="relative isolate overflow-hidden px-lg pb-section pt-section sm:px-xl">
        <GradientOrb tone="mint" className="left-[-10%] top-[-15%] h-[420px] w-[420px]" />
        <GradientOrb tone="lavender" className="right-[-15%] top-[10%] h-[360px] w-[360px]" />

        <div className="relative mx-auto flex max-w-[720px] flex-col items-center text-center">
          <span className="mb-base rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            🇻🇳 Ưu tiên cơ hội tại Việt Nam
          </span>

          <h1 className="font-display text-display-lg text-ink sm:text-display-xl md:text-display-mega">
            Op4U — Tìm cơ hội cho bạn
          </h1>

          <p className="mt-base max-w-[560px] font-sans text-body-md text-body">
            Kể hoàn cảnh của bạn, chúng tôi tìm học bổng, việc làm, khởi nghiệp và các cơ hội khác phù hợp —
            ưu tiên tại Việt Nam, kèm nguồn dẫn chứng thật.
          </p>

          <div className="mt-xl w-full max-w-[520px]">
            {!loading && !clarifyQuestion && <SearchForm onSubmit={handleFormSubmit} disabled={loading} />}

            {clarifyQuestion && !loading && (
              <ClarifyQuestion question={clarifyQuestion} onAnswer={handleClarifyAnswer} />
            )}

            {loading && <SearchProgress selectedGroups={selectedGroups} />}

            {error && (
              <p role="alert" className="mt-base font-sans text-body-sm text-semantic-error">
                {error}
              </p>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
