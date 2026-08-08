import { TOPIC_GROUPS } from "../lib/topic-groups";
import type { TopicGroupId } from "../lib/types";

interface SearchProgressProps {
  selectedGroups: TopicGroupId[];
}

/** Hiển thị tiến trình tìm kiếm theo tên nhóm — không phải màn hình trắng (FR-011). */
export default function SearchProgress({ selectedGroups }: SearchProgressProps) {
  const labels = selectedGroups.map(
    (id) => TOPIC_GROUPS.find((g) => g.id === id)?.label ?? id
  );

  return (
    <div className="search-progress" role="status" aria-live="polite">
      {labels.length === 0 ? (
        <p>🔍 Đang phân tích hoàn cảnh của bạn...</p>
      ) : (
        labels.map((label) => <p key={label}>🔍 Đang tìm {label.replace(/^[^\s]+\s/, "")}...</p>)
      )}
    </div>
  );
}
