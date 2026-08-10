import type { ResultGroup as ResultGroupType } from "../lib/types";
import OpportunityCard from "./OpportunityCard";

interface ResultGroupProps {
  group: ResultGroupType;
}

export default function ResultGroup({ group }: ResultGroupProps) {
  return (
    <section className="flex flex-col gap-base">
      <div className="flex flex-wrap items-center gap-sm">
        <h2 className="font-display text-display-sm text-ink">{group.label}</h2>
        {group.searchQueries.length > 0 && (
          <details className="font-sans text-caption text-muted">
            <summary className="cursor-pointer select-none text-caption-uppercase text-muted hover:text-ink">
              {group.searchQueries.length} câu tìm kiếm đã dùng
            </summary>
            <ul className="mt-xxs flex flex-wrap gap-xs">
              {group.searchQueries.map((query) => (
                <li
                  key={query}
                  className="rounded-pill bg-surface-strong px-sm py-xxs font-sans text-caption text-body"
                >
                  {query}
                </li>
              ))}
            </ul>
          </details>
        )}
      </div>

      {group.error ? (
        // Chỉ hiện nguyên văn lỗi, KHÔNG bọc thêm câu dẫn.
        // Trước đây câu này là "Op4U gặp trục trặc khi tìm nhóm này ({error}).
        // Các nhóm khác vẫn hiển thị bình thường." — vừa lặp chữ "Op4U" hai
        // lần, vừa lồng câu trong ngoặc, và vế cuối SAI SỰ THẬT khi mọi nhóm
        // cùng lỗi. Trường hợp đó giờ được gộp thành một thông báo ở đầu
        // trang (app/results/page.tsx), nên ở đây chỉ cần nói ngắn gọn.
        <p className="rounded-lg border border-hairline bg-canvas-soft px-base py-sm font-sans text-body-sm text-muted">
          {group.error}
        </p>
      ) : group.opportunities.length === 0 ? (
        <p className="rounded-lg border border-hairline bg-canvas-soft px-base py-sm font-sans text-body-sm text-muted">
          Lần này Op4U chưa tìm thấy nguồn đủ tin cậy cho nhóm này. Thà không hiển thị còn hơn đưa thông tin
          chưa chắc chắn.
        </p>
      ) : (
        <div className="grid grid-cols-1 gap-base sm:grid-cols-2 lg:grid-cols-3">
          {group.opportunities.map((opp, index) => (
            <OpportunityCard key={`${opp.id}-${index}`} opportunity={opp} />
          ))}
        </div>
      )}
    </section>
  );
}
