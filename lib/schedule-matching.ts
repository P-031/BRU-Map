// จับคู่ข้อความห้อง/อาคารจากตารางเรียน → location / room ใน DB
// ใช้หลัง AI อ่านค่า หรือตอนบันทึก/แก้ไขด้วยมือ
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";

type RoomMatchRow = { id: number; code: string; location_id: number } & RowDataPacket;
type LocationMatchRow = { id: number; name: string } & RowDataPacket;

// ดึงเลขอาคารจากข้อความ เช่น "อาคาร 17", "T17-201", "17-201"
export function parseBuildingNumber(text: string): number | null {
  const normalized = text.trim();
  if (!normalized) return null;

  const patterns = [
    /อาคาร\s*(\d{1,2})/i,
    /(?:^|[^0-9])T(\d{1,2})[-/]/i,
    /(?:^|[^0-9])(\d{1,2})[-/]\d{2,4}(?:[^0-9]|$)/,
    /อ\.?\s*(\d{1,2})/i,
  ];

  for (const pattern of patterns) {
    const match = normalized.match(pattern);
    if (match?.[1]) {
      const num = Number(match[1]);
      if (num >= 1 && num <= 99) return num;
    }
  }

  return null;
}

// หา location_id จากเลขอาคาร — ลอง id ตรงก่อน แล้วค้นชื่อ
export async function findLocationByBuildingNumber(buildingNumber: number): Promise<number | null> {
  const [byId] = await pool.query<LocationMatchRow[]>(
    `SELECT id, name FROM locations WHERE id = ? LIMIT 1`,
    [buildingNumber]
  );
  if (byId[0]) return byId[0].id;

  const [byName] = await pool.query<LocationMatchRow[]>(
    `SELECT id, name FROM locations
     WHERE name LIKE ? OR name LIKE ?
     ORDER BY id ASC
     LIMIT 1`,
    [`%อาคาร ${buildingNumber}%`, `%อาคาร ${buildingNumber} %`]
  );
  return byName[0]?.id ?? null;
}

// หา room จากรหัสห้อง — exact match ก่อน แล้ว fuzzy
export async function findRoomByCode(code: string): Promise<{ roomId: number; locationId: number } | null> {
  const trimmed = code.trim();
  if (!trimmed) return null;

  const [exact] = await pool.query<RoomMatchRow[]>(
    `SELECT id, code, location_id FROM rooms WHERE code = ? LIMIT 1`,
    [trimmed]
  );
  if (exact[0]) {
    return { roomId: exact[0].id, locationId: exact[0].location_id };
  }

  const [fuzzy] = await pool.query<RoomMatchRow[]>(
    `SELECT id, code, location_id FROM rooms WHERE code LIKE ? ORDER BY LENGTH(code) ASC LIMIT 1`,
    [`%${trimmed}%`]
  );
  if (fuzzy[0]) {
    return { roomId: fuzzy[0].id, locationId: fuzzy[0].location_id };
  }

  return null;
}

// pipeline จับคู่: room code → building number → ไม่เจอคืน null
export async function matchScheduleLocation(roomText: string | null): Promise<{
  locationId: number | null;
  roomId: number | null;
}> {
  if (!roomText?.trim()) {
    return { locationId: null, roomId: null };
  }

  const text = roomText.trim();

  const roomMatch = await findRoomByCode(text);
  if (roomMatch) {
    return { locationId: roomMatch.locationId, roomId: roomMatch.roomId };
  }

  const buildingNumber = parseBuildingNumber(text);
  if (buildingNumber != null) {
    const locationId = await findLocationByBuildingNumber(buildingNumber);
    return { locationId, roomId: null };
  }

  return { locationId: null, roomId: null };
}
