// ประเภทข้อมูลตารางเรียนส่วนตัว (DB + API + ผลจาก AI)

/** แถวในตาราง schedule_entries */
export type ScheduleEntry = {
  id: number;
  user_id: number;
  course_code: string | null;
  course_name: string;
  day_of_week: number;
  start_time: string;
  end_time: string;
  room_text: string | null;
  room_id: number | null;
  location_id: number | null;
  created_at: Date;
  updated_at: Date;
};

/** รายวิชาพร้อมชื่ออาคาร/พิกัด สำหรับแสดงผลและนำทาง */
export type ScheduleEntryWithDetails = ScheduleEntry & {
  location_name: string | null;
  room_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

/** รูปแบบที่ Gemini คืนมา (camelCase สำหรับ frontend/API) */
export type ExtractedScheduleRow = {
  courseCode: string | null;
  courseName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomText: string | null;
  locationId: number | null;
  roomId: number | null;
};

/** 0=อาทิตย์ … 6=เสาร์ — ตรงกับ JS Date.getDay() */
export const THAI_DAY_NAMES = [
  "อาทิตย์",
  "จันทร์",
  "อังคาร",
  "พุธ",
  "พฤหัสบดี",
  "ศุกร์",
  "เสาร์",
] as const;

export function formatScheduleTime(time: string): string {
  const part = String(time).slice(0, 5);
  return part;
}

export function formatScheduleDay(dayOfWeek: number): string {
  return THAI_DAY_NAMES[dayOfWeek] ?? `วัน ${dayOfWeek}`;
}
