// ฟังก์ชันจัดการสถานที่ในตาราง locations / rooms / location_images
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import { isOpenNow } from "@/lib/location-hours";

export type Location = {
  id: number;
  name: string;
  type: string | null;
  description: string | null;
  latitude: number | null;
  longitude: number | null;
  address: string | null;
  image_url: string | null;
  is_open: number;
  open_time: string | null;
  close_time: string | null;
  icon_type: string | null;
  parent_id: number | null;
};

export type Room = {
  id: number;
  code: string;
  name: string | null;
  location_id: number;
  capacity: number | null;
};

export type LocationImage = {
  id: number;
  location_id: number;
  image_url: string;
  sort_order: number;
};

type LocationRow = Location & RowDataPacket;
type RoomRow = Room & RowDataPacket;
type LocationImageRow = LocationImage & RowDataPacket;

// ข้อมูลย่อสำหรับ marker บนแผนที่ / ผลค้นหา
export type LocationSummary = {
  id: number;
  name: string;
  type: string | null;
  latitude: number;
  longitude: number;
  address: string | null;
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
  icon_type: string | null;
};

// ข้อมูลเต็มสำหรับ bottom sheet
export type LocationDetail = LocationSummary & {
  description: string | null;
  image_url: string | null;
  rooms: Room[];
  images: LocationImage[];
};

// แปลง row จาก DB → LocationSummary (ข้ามถ้าไม่มีพิกัด)
function toSummary(row: LocationRow): LocationSummary | null {
  if (row.latitude == null || row.longitude == null) return null;

  const openTime = row.open_time ? String(row.open_time) : null;
  const closeTime = row.close_time ? String(row.close_time) : null;

  return {
    id: row.id,
    name: row.name,
    type: row.type,
    latitude: Number(row.latitude),
    longitude: Number(row.longitude),
    address: row.address,
    open_time: openTime,
    close_time: closeTime,
    is_open: isOpenNow({
      is_open: Boolean(row.is_open),
      open_time: openTime,
      close_time: closeTime,
    }),
    icon_type: row.icon_type,
  };
}

const locationSelectFields = `
  id, name, type, latitude, longitude, address, is_open, open_time, close_time, icon_type
`;

// โหลดสถานที่ทั้งหมดที่มีพิกัด (ใส่ marker บนแผนที่)
export async function getAllLocations(): Promise<LocationSummary[]> {
  const [rows] = await pool.query<LocationRow[]>(
    `SELECT ${locationSelectFields}
     FROM locations
     WHERE latitude IS NOT NULL AND longitude IS NOT NULL
     ORDER BY name ASC`
  );

  return rows
    .map((row) => toSummary(row))
    .filter((item): item is LocationSummary => item !== null);
}

// ค้นหาจากชื่อ คำอธิบาย ที่อยู่ ประเภท
export async function searchLocations(query: string): Promise<LocationSummary[]> {
  const keyword = `%${query.trim()}%`;

  const [rows] = await pool.query<LocationRow[]>(
    `SELECT ${locationSelectFields}
     FROM locations
     WHERE latitude IS NOT NULL
       AND longitude IS NOT NULL
       AND (
         name LIKE ?
         OR description LIKE ?
         OR address LIKE ?
         OR type LIKE ?
       )
     ORDER BY
       CASE
         WHEN name LIKE ? THEN 0
         ELSE 1
       END,
       name ASC
     LIMIT 20`,
    [keyword, keyword, keyword, keyword, `${query.trim()}%`]
  );

  return rows
    .map((row) => toSummary(row))
    .filter((item): item is LocationSummary => item !== null);
}

// โหลดรายละเอียดสถานที่ + ห้อง + รูป
export async function getLocationById(id: number): Promise<LocationDetail | null> {
  const [locationRows] = await pool.query<LocationRow[]>(
    `SELECT *
     FROM locations
     WHERE id = ?
     LIMIT 1`,
    [id]
  );

  const location = locationRows[0];
  if (!location) return null;

  const summary = toSummary(location);
  if (!summary) return null;

  const [roomRows] = await pool.query<RoomRow[]>(
    `SELECT id, code, name, location_id, capacity
     FROM rooms
     WHERE location_id = ?
     ORDER BY code ASC`,
    [id]
  );

  const [imageRows] = await pool.query<LocationImageRow[]>(
    `SELECT id, location_id, image_url, sort_order
     FROM location_images
     WHERE location_id = ?
     ORDER BY sort_order ASC, id ASC`,
    [id]
  );

  return {
    ...summary,
    description: location.description,
    image_url: location.image_url,
    rooms: roomRows,
    images: imageRows,
  };
}
