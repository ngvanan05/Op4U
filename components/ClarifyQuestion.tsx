import { SKIP_CLARIFY_OPTION, type ClarifyQuestion as ClarifyQuestionType } from "../lib/types";

interface ClarifyQuestionProps {
  question: ClarifyQuestionType;
  onAnswer: (answer: string) => void;
}

/** Câu hỏi làm rõ dạng nút chọn nhanh — luôn kèm "Bỏ qua, tìm luôn" (FR-010). */
export default function ClarifyQuestion({ question, onAnswer }: ClarifyQuestionProps) {
  return (
    <div
      role="group"
      aria-label={question.text}
      className="flex flex-col gap-base rounded-xl border border-hairline bg-surface-card p-lg text-left shadow-soft"
    >
      <p className="font-sans text-body-md text-body-strong">🤖 {question.text}</p>
      <div className="flex flex-wrap gap-sm">
        {question.options.map((option) =>
          option === SKIP_CLARIFY_OPTION ? (
            <button
              key={option}
              type="button"
              onClick={() => onAnswer(option)}
              className="rounded-pill px-base py-xs font-sans text-button text-muted underline decoration-hairline-strong underline-offset-4 transition-colors hover:text-ink"
            >
              {option}
            </button>
          ) : (
            <button
              key={option}
              type="button"
              onClick={() => onAnswer(option)}
              className="h-10 rounded-pill border border-hairline-strong bg-transparent px-lg font-sans text-button text-ink transition-colors hover:bg-surface-strong"
            >
              {option}
            </button>
          )
        )}
      </div>
    </div>
  );
}
