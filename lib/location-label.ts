// ชื่อสั้นสำหรับแสดงบน marker แผนที่
export function formatMapLocationLabel(name: string): string {
  const trimmed = name.trim();
  const match = trimmed.match(/^(อาคาร\s*\d+)/);
  if (match) {
    return match[1].replace(/\s+/g, " ").trim();
  }
  return trimmed;
}

export function truncateMapLabel(label: string, maxLength = 18): string {
  if (label.length <= maxLength) return label;
  return `${label.slice(0, maxLength - 1)}…`;
}
