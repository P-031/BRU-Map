// ความสูงเนื้อหาแผงกิจกรรม (ไม่รวม safe-area ด้านล่าง)
export const ACTIVITIES_SHEET_COLLAPSED_HEIGHT = 96;

const ACTIVITIES_SHEET_SAFE_BOTTOM = "max(8px, env(safe-area-inset-bottom, 0px))";

/** ความสูงรวมแผงตอนย่อ — padding safe-area ไม่กินพื้นที่เนื้อหา */
export function activitiesSheetCollapsedHeight(extraPx = 0): string {
  return `calc(${ACTIVITIES_SHEET_COLLAPSED_HEIGHT + extraPx}px + ${ACTIVITIES_SHEET_SAFE_BOTTOM})`;
}
