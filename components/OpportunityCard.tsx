import type { Opportunity } from "../lib/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export default function OpportunityCard({ opportunity }: OpportunityCardProps) {
  return (
    <article className="flex flex-col gap-sm rounded-xl border border-hairline bg-surface-card p-lg transition-shadow hover:shadow-soft">
      <h3 className="font-sans text-title-md text-ink">{opportunity.title}</h3>
      <p className="font-sans text-body-md text-body">{opportunity.description}</p>
      <p className="font-sans text-caption text-muted">{opportunity.matchNote}</p>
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
