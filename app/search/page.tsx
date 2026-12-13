"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import ClarifyQuestion from "../../components/ClarifyQuestion";
import GradientOrb from "../../components/GradientOrb";
import SearchForm, { type SearchFormValues } from "../../components/SearchForm";
import SearchProgress from "../../components/SearchProgress";
import { loadGeminiApiKey, saveGeminiApiKey, saveSearchState, searchRequestHeaders } from "../../lib/session-storage";
import type { AggregatedResult, ClarifyQuestion as ClarifyQuestionType, TopicGroupId } from "../../lib/types";

type SearchApiResponse =
  | (AggregatedResult & { status: "ok" })
  | { status: "needs_clarification"; question: ClarifyQuestionType }
  | { status: "error"; message: string };

export default function SearchPage() {
  const router = useRouter();
  const [apiKey, setApiKey] = useState("");
  const [profile, setProfile] = useState<SearchFormValues | null>(null);
  const [clarifyQuestion, setClarifyQuestion] = useState<ClarifyQuestionType | null>(null);
  const [selectedGroups, setSelectedGroups] = useState<TopicGroupId[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setApiKey(loadGeminiApiKey());
  }, []);

  async function runSearch(values: SearchFormValues, clarifyAnswer: string | null) {
    setLoading(true);
    setError(null);

    try {
      saveGeminiApiKey(apiKey);
      const response = await fetch("/api/search", {
        method: "POST",
        headers: searchRequestHeaders(apiKey),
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
      setError("Op4U đang gặp trục trặc khi tìm kiếm. Vui lòng thử lại sau ít phút.");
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
      <section className="relative isolate overflow-hidden px-lg pb-section pt-xxl sm:px-xl">
        <GradientOrb
          tone="mint"
          drift="a"
          blurClassName="blur-2xl"
          opacityClassName="opacity-80"
          className="left-[-5%] top-[-12%] h-[520px] w-[520px]"
        />
        <GradientOrb
          tone="lavender"
          drift="b"
          blurClassName="blur-2xl"
          opacityClassName="opacity-70"
          className="right-[-8%] top-[6%] h-[460px] w-[460px]"
        />

        <div className="relative mx-auto flex max-w-[720px] flex-col items-center text-center">
          <h1 className="font-display text-display-lg text-ink sm:text-display-xl">
            Kể cho Op4U nghe về bạn
          </h1>

          <p className="mt-base max-w-[560px] font-sans text-body-md text-body">
            Càng cụ thể, kết quả càng đúng. Op4U ưu tiên tìm cơ hội tại Việt Nam trước, rồi mở rộng ra quốc tế
            nếu bạn muốn — mọi kết quả đều kèm nguồn dẫn chứng.
          </p>

          <div className="mt-xl w-full max-w-[520px]">
            {!loading && !clarifyQuestion && (
              <SearchForm
                onSubmit={handleFormSubmit}
                apiKey={apiKey}
                onApiKeyChange={setApiKey}
              />
            )}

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
