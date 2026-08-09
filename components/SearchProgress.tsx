import GradientOrb from "./GradientOrb";
import { TOPIC_GROUPS } from "../lib/topic-groups";
import { stripEmoji } from "../lib/topic-label";
import type { TopicGroupId } from "../lib/types";

interface SearchProgressProps {
  selectedGroups: TopicGroupId[];
}

const ORB_TONES = ["mint", "peach", "lavender", "sky", "rose"] as const;

/** Hiển thị tiến trình tìm kiếm theo tên nhóm — không phải màn hình trắng (FR-011). */
export default function SearchProgress({ selectedGroups }: SearchProgressProps) {
  const labels = selectedGroups.map(
    (id) => TOPIC_GROUPS.find((g) => g.id === id)?.label ?? id
  );

  return (
    <div
      role="status"
      aria-live="polite"
      className="relative flex flex-col items-center gap-sm overflow-hidden rounded-xl border border-hairline bg-canvas-soft p-lg text-center"
    >
      <div className="relative h-16 w-16">
        <GradientOrb tone={ORB_TONES[selectedGroups.length % ORB_TONES.length]} className="inset-0 h-16 w-16 animate-pulse" />
      </div>

      {labels.length === 0 ? (
        <p className="font-sans text-body-md text-muted">Đang phân tích hoàn cảnh của bạn...</p>
      ) : (
        <div className="flex flex-col gap-xxs">
          {labels.map((label) => (
            <p key={label} className="font-sans text-body-sm text-muted">
              Đang tìm {stripEmoji(label)}...
            </p>
          ))}
        </div>
      )}
    </div>
  );
}
