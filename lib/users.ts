// ฟังก์ชันจัดการ user ในตาราง users
import type { RowDataPacket, ResultSetHeader } from "mysql2";
import pool from "@/lib/db";
import { roleToLabel, type UserRole } from "@/lib/roles";

// โครงสร้างข้อมูล user จาก database
export type User = {
  id: number;
  username: string;
  password_hash: string | null;
  full_name: string | null;
  student_id: string | null;
  email: string;
  role: UserRole;
  faculty: string | null;
  google_id: string | null;
  auth_provider: "local" | "google";
};

type UserRow = User & RowDataPacket;

// หา user จาก id
export async function findUserById(id: number): Promise<User | null> {
  const [rows] = await pool.query<UserRow[]>(
    "SELECT * FROM users WHERE id = ? LIMIT 1",
    [id]
  );
  return rows[0] ?? null;
}

// หา user จากอีเมล (ใช้ตอน login)
export async function findUserByEmail(email: string): Promise<User | null> {
  const [rows] = await pool.query<UserRow[]>(
    "SELECT * FROM users WHERE email = ? LIMIT 1",
    [email]
  );
  return rows[0] ?? null;
}

// หา user จาก google_id (ใช้ตอน Google login)
export async function findUserByGoogleId(googleId: string): Promise<User | null> {
  const [rows] = await pool.query<UserRow[]>(
    "SELECT * FROM users WHERE google_id = ? LIMIT 1",
    [googleId]
  );
  return rows[0] ?? null;
}

// สร้าง user ใหม่จากหน้าลงทะเบียน (email + password)
export async function createLocalUser(input: {
  username: string;
  email: string;
  passwordHash: string;
  fullName: string;
  role: UserRole;
  faculty: string | null;
  studentId: string | null;
}): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO users
      (username, password_hash, full_name, student_id, email, role, faculty, auth_provider)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'local')`,
    [
      input.username,
      input.passwordHash,
      input.fullName,
      input.studentId,
      input.email,
      input.role,
      input.faculty,
    ]
  );
  return result.insertId;
}

// สร้างหรืออัปเดต user เมื่อ login ด้วย Google
export async function upsertGoogleUser(input: {
  googleId: string;
  email: string;
  fullName: string;
}): Promise<User> {
  const existingByGoogle = await findUserByGoogleId(input.googleId);
  if (existingByGoogle) {
    return existingByGoogle;
  }

  // ถ้าเคยสมัครด้วย email แล้ว → ผูก google_id เข้า account เดิม
  const existingByEmail = await findUserByEmail(input.email);
  if (existingByEmail) {
    await pool.query(
      `UPDATE users
       SET google_id = ?, auth_provider = 'google', full_name = COALESCE(full_name, ?)
       WHERE id = ?`,
      [input.googleId, input.fullName, existingByEmail.id]
    );
    const updated = await findUserByEmail(input.email);
    if (!updated) throw new Error("Failed to update Google user");
    return updated;
  }

  // ยังไม่มี account → สร้างใหม่ (role เริ่มต้น external)
  const username = input.email.split("@")[0].slice(0, 50);
  await pool.query<ResultSetHeader>(
    `INSERT INTO users
      (username, password_hash, full_name, email, role, auth_provider, google_id)
     VALUES (?, NULL, ?, ?, 'external', 'google', ?)`,
    [username, input.fullName, input.email, input.googleId]
  );

  const created = await findUserByEmail(input.email);
  if (!created) throw new Error("Failed to create Google user");
  return created;
}

// ตรวจว่าอีเมลถูกใช้แล้วหรือยัง
export async function emailExists(email: string): Promise<boolean> {
  const user = await findUserByEmail(email);
  return user !== null;
}

// ตรวจว่ารหัสนักศึกษา/อาจารย์ซ้ำหรือไม่
export async function studentIdExists(studentId: string): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE student_id = ? LIMIT 1",
    [studentId]
  );
  return rows.length > 0;
}

// ตรวจรหัสซ้ำ แต่ไม่นับ user คนปัจจุบัน (ใช้ตอนแก้ profile)
export async function studentIdExistsForOtherUser(
  studentId: string,
  userId: number
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM users WHERE student_id = ? AND id != ? LIMIT 1",
    [studentId, userId]
  );
  return rows.length > 0;
}

// ตรวจว่าข้อมูล profile ครบหรือยัง (ใช้ redirect ไปหน้า profile)
export function isProfileIncomplete(user: User): boolean {
  if (user.role === "admin") return false;
  if (!user.full_name?.trim()) return true;
  if (user.auth_provider === "google" && user.role === "external") return true;
  if ((user.role === "student" || user.role === "teacher") && !user.faculty) {
    return true;
  }
  return false;
}

// ข้อมูลที่ส่งกลับให้หน้า profile / API
export type ProfileData = {
  fullName: string;
  email: string;
  userType: string;
  role: UserRole;
  faculty: string | null;
  studentId: string | null;
  authProvider: "local" | "google";
  profileComplete: boolean;
};

// แปลง User จาก DB → รูปแบบที่ frontend ใช้
export function toProfileData(user: User): ProfileData {
  return {
    fullName: user.full_name ?? "",
    email: user.email,
    userType: roleToLabel(user.role),
    role: user.role,
    faculty: user.faculty,
    studentId: user.student_id,
    authProvider: user.auth_provider,
    profileComplete: !isProfileIncomplete(user),
  };
}

// บันทึกการแก้ไข profile
export async function updateUserProfile(
  userId: number,
  input: {
    fullName: string;
    role: UserRole;
    faculty: string | null;
    studentId: string | null;
  }
): Promise<void> {
  await pool.query(
    `UPDATE users
     SET full_name = ?, role = ?, faculty = ?, student_id = ?
     WHERE id = ?`,
    [input.fullName, input.role, input.faculty, input.studentId, userId]
  );
}
