import type { ClarifyQuestion as ClarifyQuestionType } from "../lib/types";

interface ClarifyQuestionProps {
  question: ClarifyQuestionType;
  onAnswer: (answer: string) => void;
}

/** Câu hỏi làm rõ dạng nút chọn nhanh — luôn kèm "Bỏ qua, tìm luôn" (FR-010). */
export default function ClarifyQuestion({ question, onAnswer }: ClarifyQuestionProps) {
  return (
    <div className="clarify-question" role="group" aria-label={question.text}>
      <p>🤖 {question.text}</p>
      <div className="clarify-options">
        {question.options.map((option) => (
          <button key={option} type="button" onClick={() => onAnswer(option)}>
            {option}
          </button>
        ))}
      </div>
    </div>
  );
}
