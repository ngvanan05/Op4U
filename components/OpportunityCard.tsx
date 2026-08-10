import AddToCalendarButton from "./AddToCalendarButton";
import type { Opportunity } from "../lib/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export default function OpportunityCard({ opportunity }: OpportunityCardProps) {
  return (
    <article className="flex flex-col gap-sm rounded-xl border border-hairline bg-surface-card p-lg transition-all duration-300 ease-out hover:-translate-y-[3px] hover:border-hairline-strong hover:shadow-soft-lifted">
      <div className="flex flex-wrap items-start justify-between gap-xs">
        <h3 className="font-sans text-title-md text-ink">{opportunity.title}</h3>
        {opportunity.deadline && (
          <span className="whitespace-nowrap rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink">
            {opportunity.deadline}
          </span>
        )}
      </div>

      <p className="font-sans text-body-md text-body">{opportunity.description}</p>

      {opportunity.requiredDocuments.length > 0 && (
        <p className="font-sans text-body-sm text-body">
          <span className="text-body-strong">Giấy tờ cần chuẩn bị:</span>{" "}
          {opportunity.requiredDocuments.join(", ")}
        </p>
      )}

      <p className="font-sans text-caption text-muted">{opportunity.matchNote}</p>

      <AddToCalendarButton opportunity={opportunity} />

      <ul className="mt-xxs flex flex-wrap gap-xs">
        {opportunity.sources.map((source) => (
          <li key={source.url}>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-block rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption-uppercase text-ink transition-colors hover:bg-hairline-strong"
            >
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
