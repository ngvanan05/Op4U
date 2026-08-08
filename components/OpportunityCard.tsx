import type { Opportunity } from "../lib/types";

interface OpportunityCardProps {
  opportunity: Opportunity;
}

export default function OpportunityCard({ opportunity }: OpportunityCardProps) {
  return (
    <article className="opportunity-card">
      <h3>{opportunity.title}</h3>
      <p className="opportunity-description">{opportunity.description}</p>
      <p className="opportunity-match-note">{opportunity.matchNote}</p>
      <ul className="opportunity-sources">
        {opportunity.sources.map((source) => (
          <li key={source.url}>
            <a href={source.url} target="_blank" rel="noopener noreferrer">
              {source.title}
            </a>
          </li>
        ))}
      </ul>
    </article>
  );
}
