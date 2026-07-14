// CRUD ตารางเรียนส่วนตัว (schedule_entries)
// แต่ละ user มีตารางของตัวเอง — ไม่แชร์กับคนอื่น
import type { ResultSetHeader, RowDataPacket } from "mysql2";
import pool from "@/lib/db";
import type { ScheduleEntry, ScheduleEntryWithDetails } from "@/lib/schedule-types";

type ScheduleEntryRow = ScheduleEntry & RowDataPacket;
type ScheduleEntryWithDetailsRow = ScheduleEntryWithDetails & RowDataPacket;

// JOIN locations + rooms สำหรับแสดงชื่ออาคาร/ห้องและพิกัด
const detailsSelect = `
  se.*,
  l.name AS location_name,
  l.latitude AS latitude,
  l.longitude AS longitude,
  r.code AS room_code
`;

// แปลง snake_case จาก DB → camelCase สำหรับ API/frontend
function serializeEntry(row: ScheduleEntryWithDetails) {
  return {
    id: row.id,
    courseCode: row.course_code,
    courseName: row.course_name,
    dayOfWeek: row.day_of_week,
    startTime: String(row.start_time).slice(0, 5),
    endTime: String(row.end_time).slice(0, 5),
    roomText: row.room_text,
    roomId: row.room_id,
    locationId: row.location_id,
    locationName: row.location_name,
    roomCode: row.room_code,
    latitude: row.latitude != null ? Number(row.latitude) : null,
    longitude: row.longitude != null ? Number(row.longitude) : null,
  };
}

export { serializeEntry };

// โหลดตารางเรียนทั้งหมดของ user (เรียงตามวัน → เวลา)
export async function getScheduleEntriesByUserId(
  userId: number
): Promise<ScheduleEntryWithDetails[]> {
  const [rows] = await pool.query<ScheduleEntryWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM schedule_entries se
     LEFT JOIN locations l ON l.id = se.location_id
     LEFT JOIN rooms r ON r.id = se.room_id
     WHERE se.user_id = ?
     ORDER BY se.day_of_week ASC, se.start_time ASC, se.course_name ASC`,
    [userId]
  );
  return rows;
}

// เพิ่มรายวิชาเดียว
export async function createScheduleEntry(input: {
  userId: number;
  courseCode: string | null;
  courseName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomText: string | null;
  roomId: number | null;
  locationId: number | null;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO schedule_entries
      (user_id, course_code, course_name, day_of_week, start_time, end_time, room_text, room_id, location_id)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.userId,
      input.courseCode,
      input.courseName,
      input.dayOfWeek,
      input.startTime,
      input.endTime,
      input.roomText,
      input.roomId,
      input.locationId,
    ]
  );
  return result.insertId;
}

// แทนที่ตารางทั้งหมด — ใช้ตอนนำเข้า/แก้ไขทั้งตาราง (ลบเก่าแล้ว insert ใหม่)
export async function replaceScheduleEntriesForUser(
  userId: number,
  entries: Array<{
    courseCode: string | null;
    courseName: string;
    dayOfWeek: number;
    startTime: string;
    endTime: string;
    roomText: string | null;
    roomId: number | null;
    locationId: number | null;
  }>
): Promise<number[]> {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    await connection.query("DELETE FROM schedule_entries WHERE user_id = ?", [userId]);

    const ids: number[] = [];
    for (const entry of entries) {
      const [result] = await connection.query<ResultSetHeader>(
        `INSERT INTO schedule_entries
          (user_id, course_code, course_name, day_of_week, start_time, end_time, room_text, room_id, location_id)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          entry.courseCode,
          entry.courseName,
          entry.dayOfWeek,
          entry.startTime,
          entry.endTime,
          entry.roomText,
          entry.roomId,
          entry.locationId,
        ]
      );
      ids.push(result.insertId);
    }

    await connection.commit();
    return ids;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

// แก้ไขรายวิชาเดียว — อัปเดตเฉพาะฟิลด์ที่ส่งมา
export async function updateScheduleEntry(
  id: number,
  userId: number,
  input: {
    courseCode?: string | null;
    courseName?: string;
    dayOfWeek?: number;
    startTime?: string;
    endTime?: string;
    roomText?: string | null;
    roomId?: number | null;
    locationId?: number | null;
  }
): Promise<boolean> {
  const fields: string[] = [];
  const values: unknown[] = [];

  if (input.courseCode !== undefined) {
    fields.push("course_code = ?");
    values.push(input.courseCode);
  }
  if (input.courseName !== undefined) {
    fields.push("course_name = ?");
    values.push(input.courseName);
  }
  if (input.dayOfWeek !== undefined) {
    fields.push("day_of_week = ?");
    values.push(input.dayOfWeek);
  }
  if (input.startTime !== undefined) {
    fields.push("start_time = ?");
    values.push(input.startTime);
  }
  if (input.endTime !== undefined) {
    fields.push("end_time = ?");
    values.push(input.endTime);
  }
  if (input.roomText !== undefined) {
    fields.push("room_text = ?");
    values.push(input.roomText);
  }
  if (input.roomId !== undefined) {
    fields.push("room_id = ?");
    values.push(input.roomId);
  }
  if (input.locationId !== undefined) {
    fields.push("location_id = ?");
    values.push(input.locationId);
  }

  if (fields.length === 0) return false;

  values.push(id, userId);
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE schedule_entries SET ${fields.join(", ")} WHERE id = ? AND user_id = ?`,
    values
  );
  return result.affectedRows > 0;
}

// ลบรายวิชา — ต้องเป็นของ user คนนั้นเท่านั้น
export async function deleteScheduleEntry(id: number, userId: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM schedule_entries WHERE id = ? AND user_id = ?",
    [id, userId]
  );
  return result.affectedRows > 0;
}

// โหลดรายวิชาเดียวพร้อมรายละเอียดอาคาร (ใช้หน้าแก้ไข)
export async function getScheduleEntryById(
  id: number,
  userId: number
): Promise<ScheduleEntryWithDetails | null> {
  const [rows] = await pool.query<ScheduleEntryWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM schedule_entries se
     LEFT JOIN locations l ON l.id = se.location_id
     LEFT JOIN rooms r ON r.id = se.room_id
     WHERE se.id = ? AND se.user_id = ?
     LIMIT 1`,
    [id, userId]
  );
  return rows[0] ?? null;
}
