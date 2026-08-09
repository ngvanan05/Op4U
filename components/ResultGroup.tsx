import type { ResultGroup as ResultGroupType } from "../lib/types";
import OpportunityCard from "./OpportunityCard";

interface ResultGroupProps {
  group: ResultGroupType;
}

export default function ResultGroup({ group }: ResultGroupProps) {
  return (
    <section className="flex flex-col gap-base">
      <h2 className="font-display text-display-sm text-ink">{group.label}</h2>
      {group.error ? (
        <p className="rounded-lg border border-hairline bg-canvas-soft px-base py-sm font-sans text-body-sm text-muted">
          Không thể tìm cho nhóm này lúc này ({group.error}). Các nhóm khác vẫn hiển thị bình thường.
        </p>
      ) : group.opportunities.length === 0 ? (
        <p className="rounded-lg border border-hairline bg-canvas-soft px-base py-sm font-sans text-body-sm text-muted">
          Chưa tìm thấy cơ hội phù hợp cho nhóm này.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-base sm:grid-cols-2 lg:grid-cols-3">
          {group.opportunities.map((opp) => (
            <OpportunityCard key={opp.id} opportunity={opp} />
          ))}
        </div>
      )}
    </section>
  );
}
