// ฟังก์ชันจัดการคำขอแนะนำกิจกรรม (activity_requests)
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import type { UserRole } from "@/lib/roles";

export type ActivityRequestStatus = "pending" | "approved" | "rejected";

export type ActivityRequest = {
  id: number;
  user_id: number;
  title: string;
  description: string | null;
  faculty: string | null;
  requester_type: Exclude<UserRole, "admin">;
  location_id: number | null;
  room_id: number | null;
  room_text: string | null;
  start_at: Date;
  end_at: Date;
  status: ActivityRequestStatus;
  admin_id: number | null;
  admin_note: string | null;
  reviewed_at: Date | null;
  created_at: Date;
  updated_at: Date;
};

type ActivityRequestRow = ActivityRequest & RowDataPacket;

// ข้อมูลคำขอพร้อมชื่อผู้ยื่น/สถานที่ (ใช้ใน admin และหน้ารายการ)
export type ActivityRequestWithDetails = ActivityRequest & {
  requester_name: string | null;
  requester_email: string;
  location_name: string | null;
  room_code: string | null;
  latitude: number | null;
  longitude: number | null;
};

type ActivityRequestWithDetailsRow = ActivityRequestWithDetails & RowDataPacket;

const detailsSelect = `
  ar.*,
  u.full_name AS requester_name,
  u.email AS requester_email,
  l.name AS location_name,
  l.latitude AS latitude,
  l.longitude AS longitude,
  r.code AS room_code
`;

// สร้างคำขอใหม่ (status = pending)
export async function createActivityRequest(input: {
  userId: number;
  title: string;
  description: string | null;
  faculty: string | null;
  requesterType: Exclude<UserRole, "admin">;
  locationId: number | null;
  roomId: number | null;
  roomText: string | null;
  startAt: Date;
  endAt: Date;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO activity_requests
      (user_id, title, description, faculty, requester_type, location_id, room_id, room_text, start_at, end_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [
      input.userId,
      input.title,
      input.description,
      input.faculty,
      input.requesterType,
      input.locationId,
      input.roomId,
      input.roomText,
      input.startAt,
      input.endAt,
    ]
  );

  return result.insertId;
}

export async function getActivityRequestById(id: number): Promise<ActivityRequest | null> {
  const [rows] = await pool.query<ActivityRequestRow[]>(
    "SELECT * FROM activity_requests WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] ?? null;
}

// โหลดคำขอพร้อมรายละเอียดผู้ยื่น/สถานที่
export async function getActivityRequestWithDetailsById(
  id: number
): Promise<ActivityRequestWithDetails | null> {
  const [rows] = await pool.query<ActivityRequestWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM activity_requests ar
     JOIN users u ON u.id = ar.user_id
     LEFT JOIN locations l ON l.id = ar.location_id
     LEFT JOIN rooms r ON r.id = ar.room_id
     WHERE ar.id = ?
     LIMIT 1`,
    [id]
  );
  return rows[0] ?? null;
}

// คำขอไม่อนุมัติ — แสดงในหน้า "คำขอของฉัน" ได้กี่วันหลัง admin ตัดสิน
const REJECTED_VISIBILITY_DAYS = 1;

export async function getActivityRequestsByUserId(
  userId: number
): Promise<ActivityRequestWithDetails[]> {
  const [rows] = await pool.query<ActivityRequestWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM activity_requests ar
     JOIN users u ON u.id = ar.user_id
     LEFT JOIN locations l ON l.id = ar.location_id
     LEFT JOIN rooms r ON r.id = ar.room_id
     WHERE ar.user_id = ?
       AND (
         ar.status != 'rejected'
         OR ar.reviewed_at IS NULL
         OR ar.reviewed_at >= DATE_SUB(NOW(), INTERVAL ? DAY)
       )
     ORDER BY ar.created_at DESC`,
    [userId, REJECTED_VISIBILITY_DAYS]
  );
  return rows;
}

export async function getPendingActivityRequests(): Promise<ActivityRequestWithDetails[]> {
  const [rows] = await pool.query<ActivityRequestWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM activity_requests ar
     JOIN users u ON u.id = ar.user_id
     LEFT JOIN locations l ON l.id = ar.location_id
     LEFT JOIN rooms r ON r.id = ar.room_id
     WHERE ar.status = 'pending'
     ORDER BY ar.created_at ASC`
  );
  return rows;
}

export async function reviewActivityRequest(input: {
  requestId: number;
  adminId: number;
  status: "approved" | "rejected";
  adminNote: string | null;
}): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    `UPDATE activity_requests
     SET status = ?, admin_id = ?, admin_note = ?, reviewed_at = NOW()
     WHERE id = ? AND status = 'pending'`,
    [input.status, input.adminId, input.adminNote, input.requestId]
  );
  return result.affectedRows > 0;
}

export async function getApprovedActivityRequests(): Promise<ActivityRequestWithDetails[]> {
  const [rows] = await pool.query<ActivityRequestWithDetailsRow[]>(
    `SELECT ${detailsSelect}
     FROM activity_requests ar
     JOIN users u ON u.id = ar.user_id
     LEFT JOIN locations l ON l.id = ar.location_id
     LEFT JOIN rooms r ON r.id = ar.room_id
     WHERE ar.status = 'approved'
       AND ar.end_at >= NOW()
     ORDER BY ar.start_at ASC`
  );
  return rows;
}

// แปลง row สำหรับส่ง JSON (Date → ISO string)
export function serializeActivity(activity: ActivityRequestWithDetails) {
  return {
    id: activity.id,
    title: activity.title,
    description: activity.description,
    faculty: activity.faculty,
    requesterType: activity.requester_type,
    locationId: activity.location_id,
    roomId: activity.room_id,
    roomText: activity.room_text,
    startAt: new Date(activity.start_at).toISOString(),
    endAt: new Date(activity.end_at).toISOString(),
    status: activity.status,
    adminNote: activity.admin_note,
    requesterName: activity.requester_name,
    requesterEmail: activity.requester_email,
    locationName: activity.location_name,
    roomCode: activity.room_code,
    latitude: activity.latitude != null ? Number(activity.latitude) : null,
    longitude: activity.longitude != null ? Number(activity.longitude) : null,
    createdAt: activity.created_at,
  };
}
