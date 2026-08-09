/**
 * TOPIC_GROUPS.label giữ emoji ở đầu chuỗi trong data gốc (lib/topic-groups.ts),
 * nhưng UI không dùng icon (DESIGN-elevenlabs.md) — hàm này bỏ emoji khi hiển thị.
 */
export function stripEmoji(label: string): string {
  return label.replace(/^\S+\s/, "");
}
