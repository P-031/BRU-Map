// API ตารางเรียนส่วนตัว — GET รายการ / POST บันทึกทั้งตาราง (replaceAll)
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  getScheduleEntriesByUserId,
  replaceScheduleEntriesForUser,
  serializeEntry,
} from "@/lib/schedule-entries";
import { findUserById } from "@/lib/users";
import { matchScheduleLocation } from "@/lib/schedule-matching";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  try {
    const entries = await getScheduleEntriesByUserId(Number(session.user.id));
    return NextResponse.json({ entries: entries.map(serializeEntry) });
  } catch (error) {
    console.error("Get schedule error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดตารางเรียนได้" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const user = await findUserById(Number(session.user.id));
  if (!user) {
    return NextResponse.json({ error: "ไม่พบข้อมูลผู้ใช้" }, { status: 404 });
  }

  try {
    const body = await request.json();
    const replaceAll = Boolean(body.replaceAll);
    const rows = Array.isArray(body.entries) ? body.entries : [];

    if (rows.length === 0) {
      return NextResponse.json({ error: "ไม่มีรายวิชาให้บันทึก" }, { status: 400 });
    }

    const normalized = [];
    for (const row of rows) {
      const courseName = String(row.courseName ?? "").trim();
      const dayOfWeek = Number(row.dayOfWeek);
      const startTime = String(row.startTime ?? "").slice(0, 5);
      const endTime = String(row.endTime ?? "").slice(0, 5);

      if (!courseName || dayOfWeek < 0 || dayOfWeek > 6 || !startTime || !endTime) {
        continue;
      }

      let locationId = row.locationId ? Number(row.locationId) : null;
      let roomId = row.roomId ? Number(row.roomId) : null;
      const roomText = String(row.roomText ?? "").trim() || null;

      // ถ้ายังไม่เลือกอาคาร ลองจับคู่จาก roomText อัตโนมัติ
      if (!locationId && roomText) {
        const match = await matchScheduleLocation(roomText);
        locationId = match.locationId;
        roomId = roomId ?? match.roomId;
      }

      normalized.push({
        courseCode: String(row.courseCode ?? "").trim() || null,
        courseName,
        dayOfWeek,
        startTime,
        endTime,
        roomText,
        roomId: roomId && Number.isInteger(roomId) ? roomId : null,
        locationId: locationId && Number.isInteger(locationId) ? locationId : null,
      });
    }

    if (normalized.length === 0) {
      return NextResponse.json({ error: "ข้อมูลรายวิชาไม่ถูกต้อง" }, { status: 400 });
    }

    if (!replaceAll) {
      return NextResponse.json(
        { error: "ใช้ replaceAll: true เมื่อนำเข้าตารางเรียนใหม่" },
        { status: 400 }
      );
    }

    const ids = await replaceScheduleEntriesForUser(user.id, normalized);
    const entries = await getScheduleEntriesByUserId(user.id);

    return NextResponse.json({
      success: true,
      count: ids.length,
      entries: entries.map(serializeEntry),
    });
  } catch (error) {
    console.error("Save schedule error:", error);
    return NextResponse.json({ error: "บันทึกตารางเรียนไม่สำเร็จ" }, { status: 500 });
  }
}
