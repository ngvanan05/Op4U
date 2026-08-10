import LoadingDots from "./LoadingDots";
import { stripEmoji } from "../lib/topic-label";
import type { TopicGroup, TopicGroupId } from "../lib/types";

interface MoreTopicGroupsProps {
  groups: TopicGroup[];
  loadingGroups: Set<TopicGroupId>;
  onAdd: (groupId: TopicGroupId) => void;
}

/**
 * Các nhóm chủ đề Lớp 1 chưa chọn — người dùng tự quyết định có tìm thêm hay
 * không, thay vì phải tin tưởng hoàn toàn vào lựa chọn của AI.
 */
export default function MoreTopicGroups({ groups, loadingGroups, onAdd }: MoreTopicGroupsProps) {
  if (groups.length === 0) return null;

  return (
    <div className="flex flex-col gap-sm">
      <p className="font-sans text-caption-uppercase text-muted">Nhóm khác bạn có thể xem thêm</p>
      <div className="flex flex-wrap gap-sm">
        {groups.map((group) => {
          const loading = loadingGroups.has(group.id);
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => onAdd(group.id)}
              disabled={loading}
              className="flex h-10 items-center gap-xs rounded-pill border border-hairline-strong bg-transparent px-lg font-sans text-button text-ink transition-all duration-200 hover:bg-surface-strong active:scale-[0.98] disabled:opacity-60"
            >
              {loading ? (
                <>
                  Đang tìm
                  <LoadingDots dotClassName="h-1 w-1" />
                </>
              ) : (
                stripEmoji(group.label)
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
