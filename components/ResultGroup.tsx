import type { ResultGroup as ResultGroupType } from "../lib/types";
import OpportunityCard from "./OpportunityCard";

interface ResultGroupProps {
  group: ResultGroupType;
}

export default function ResultGroup({ group }: ResultGroupProps) {
  return (
    <section className="result-group">
      <h2>{group.label}</h2>
      {group.error ? (
        <p className="result-group-error">
          Không thể tìm cho nhóm này lúc này ({group.error}). Các nhóm khác vẫn hiển thị bình thường.
        </p>
      ) : group.opportunities.length === 0 ? (
        <p className="result-group-empty">Chưa tìm thấy cơ hội phù hợp cho nhóm này.</p>
      ) : (
        <div className="opportunity-list">
          {group.opportunities.map((opp) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
          ))}
        </div>
      )}
    </section>
  );
}
