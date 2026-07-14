// อ่านตารางเรียนจากรูปภาพด้วย Google Gemini Vision
// ใช้ env: GEMINI_API_KEY, GEMINI_MODEL (default gemini-2.5-flash)
import type { ExtractedScheduleRow } from "@/lib/schedule-types";
import { matchScheduleLocation } from "@/lib/schedule-matching";

// รูปแบบ request/response ของ Gemini REST API
type GeminiPart = { text?: string; inline_data?: { mime_type: string; data: string } };

type GeminiResponse = {
  candidates?: Array<{
    content?: { parts?: Array<{ text?: string }> };
  }>;
  error?: { message?: string };
};

// prompt ส่งให้ Gemini — บังคับตอบเป็น JSON array ของรายวิชา
const EXTRACT_PROMPT = `คุณเป็นผู้ช่วยอ่านตารางเรียนมหาวิทยาลัยจากรูปภาพ (ภาษาไทย)
ดึงรายวิชาทุกแถวที่เห็น แล้วตอบเป็น JSON array เท่านั้น ไม่มี markdown ไม่มีคำอธิบาย

แต่ละรายการต้องมีฟิลด์:
- courseCode: string|null (รหัสวิชา เช่น "GE0101")
- courseName: string (ชื่อวิชา)
- dayOfWeek: number (0=อาทิตย์, 1=จันทร์, 2=อังคาร, 3=พุธ, 4=พฤหัส, 5=ศุกร์, 6=เสาร์)
- startTime: string ("HH:MM" 24 ชม.)
- endTime: string ("HH:MM" 24 ชม.)
- roomText: string|null (ห้อง/อาคาร เช่น "T17-201", "อาคาร 17 201")

ถ้าอ่านไม่ได้ให้ตอบ []`;

// แปลงเวลาจาก AI เป็น "HH:MM" — กรองค่าผิดรูปแบบ
function normalizeTime(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  const match = trimmed.match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hour = Number(match[1]);
  const minute = Number(match[2]);
  if (hour < 0 || hour > 23 || minute < 0 || minute > 59) return null;
  return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`;
}

// แปลงวันเป็นตัวเลข 0–6 (รองรับทั้งไทย/อังกฤษ/ตัวย่อ)
function normalizeDay(value: unknown): number | null {
  if (typeof value === "number" && value >= 0 && value <= 6) return value;
  if (typeof value !== "string") return null;

  const map: Record<string, number> = {
    อาทิตย์: 0,
    อา: 0,
    sun: 0,
    sunday: 0,
    จันทร์: 1,
    จ: 1,
    mon: 1,
    monday: 1,
    อังคาร: 2,
    อ: 2,
    tue: 2,
    tuesday: 2,
    พุธ: 3,
    พ: 3,
    wed: 3,
    wednesday: 3,
    พฤหัส: 4,
    พฤ: 4,
    thu: 4,
    thursday: 4,
    ศุกร์: 5,
    ศ: 5,
    fri: 5,
    friday: 5,
    เสาร์: 6,
    ส: 6,
    sat: 6,
    saturday: 6,
  };

  const key = value.trim().toLowerCase();
  return map[key] ?? map[value.trim()] ?? null;
}

// ดึง JSON array จากข้อความที่ Gemini ตอบ (กัน markdown หรือข้อความแทรก)
function parseExtractedJson(text: string): unknown[] {
  const trimmed = text.trim();
  const jsonMatch = trimmed.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return [];

  try {
    const parsed = JSON.parse(jsonMatch[0]);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

// ส่งรูปไป Gemini แล้วคืนรายวิชาพร้อมจับคู่อาคารใน DB
export async function extractScheduleFromImage(
  buffer: Buffer,
  mimeType: string
): Promise<{ entries: ExtractedScheduleRow[]; rawText: string }> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("ยังไม่ได้ตั้งค่า GEMINI_API_KEY ใน .env.local");
  }

  const model = process.env.GEMINI_MODEL ?? "gemini-2.5-flash";
  const parts: GeminiPart[] = [
    { text: EXTRACT_PROMPT },
    {
      inline_data: {
        mime_type: mimeType,
        data: buffer.toString("base64"),
      },
    },
  ];

  // เรียก Gemini generateContent — รูปส่งเป็น base64 inline
  const response = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          temperature: 0.1,
          responseMimeType: "application/json",
        },
      }),
    }
  );

  const data = (await response.json()) as GeminiResponse;
  if (!response.ok) {
    throw new Error(data.error?.message ?? "Gemini อ่านตารางเรียนไม่สำเร็จ");
  }

  const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text ?? "[]";
  const rows = parseExtractedJson(rawText);
  const entries: ExtractedScheduleRow[] = [];

  // กรองแถวที่ข้อมูลไม่ครบ แล้วจับคู่ห้อง/อาคารอัตโนมัติ
  for (const row of rows) {
    if (!row || typeof row !== "object") continue;
    const item = row as Record<string, unknown>;

    const courseName = String(item.courseName ?? "").trim();
    const startTime = normalizeTime(item.startTime);
    const endTime = normalizeTime(item.endTime);
    const dayOfWeek = normalizeDay(item.dayOfWeek);

    if (!courseName || startTime == null || endTime == null || dayOfWeek == null) continue;

    const roomText = String(item.roomText ?? "").trim() || null;
    const match = await matchScheduleLocation(roomText);

    entries.push({
      courseCode: String(item.courseCode ?? "").trim() || null,
      courseName,
      dayOfWeek,
      startTime,
      endTime,
      roomText,
      locationId: match.locationId,
      roomId: match.roomId,
    });
  }

  return { entries, rawText };
}
