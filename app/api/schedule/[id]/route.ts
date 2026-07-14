// API รายวิชาเดียว — GET / PUT / DELETE (ต้อง login และเป็นเจ้าของ)
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  deleteScheduleEntry,
  getScheduleEntryById,
  serializeEntry,
  updateScheduleEntry,
} from "@/lib/schedule-entries";
import { matchScheduleLocation } from "@/lib/schedule-matching";

type RouteContext = { params: Promise<{ id: string }> };

export async function GET(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id: idParam } = await context.params;
  const id = Number(idParam);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "รหัสรายวิชาไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const entry = await getScheduleEntryById(id, Number(session.user.id));
    if (!entry) {
      return NextResponse.json({ error: "ไม่พบรายวิชา" }, { status: 404 });
    }
    return NextResponse.json({ entry: serializeEntry(entry) });
  } catch (error) {
    console.error("Get schedule entry error:", error);
    return NextResponse.json({ error: "โหลดข้อมูลไม่สำเร็จ" }, { status: 500 });
  }
}

export async function PUT(request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id: idParam } = await context.params;
  const id = Number(idParam);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "รหัสรายวิชาไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const body = await request.json();
    const userId = Number(session.user.id);

    let locationId = body.locationId !== undefined ? Number(body.locationId) || null : undefined;
    let roomId = body.roomId !== undefined ? Number(body.roomId) || null : undefined;
    const roomText =
      body.roomText !== undefined ? String(body.roomText ?? "").trim() || null : undefined;

    // แก้ roomText แล้วไม่ส่ง locationId — ลองจับคู่อาคารใหม่
    if (roomText !== undefined && locationId === undefined) {
      const match = await matchScheduleLocation(roomText);
      locationId = match.locationId;
      roomId = roomId ?? match.roomId;
    }

    const updated = await updateScheduleEntry(id, userId, {
      courseCode:
        body.courseCode !== undefined ? String(body.courseCode ?? "").trim() || null : undefined,
      courseName: body.courseName !== undefined ? String(body.courseName).trim() : undefined,
      dayOfWeek: body.dayOfWeek !== undefined ? Number(body.dayOfWeek) : undefined,
      startTime: body.startTime !== undefined ? String(body.startTime).slice(0, 5) : undefined,
      endTime: body.endTime !== undefined ? String(body.endTime).slice(0, 5) : undefined,
      roomText,
      roomId,
      locationId,
    });

    if (!updated) {
      return NextResponse.json({ error: "ไม่พบรายวิชา" }, { status: 404 });
    }

    const entry = await getScheduleEntryById(id, userId);
    return NextResponse.json({ entry: entry ? serializeEntry(entry) : null });
  } catch (error) {
    console.error("Update schedule entry error:", error);
    return NextResponse.json({ error: "แก้ไขไม่สำเร็จ" }, { status: 500 });
  }
}

export async function DELETE(_request: Request, context: RouteContext) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  const { id: idParam } = await context.params;
  const id = Number(idParam);
  if (!Number.isInteger(id)) {
    return NextResponse.json({ error: "รหัสรายวิชาไม่ถูกต้อง" }, { status: 400 });
  }

  try {
    const deleted = await deleteScheduleEntry(id, Number(session.user.id));
    if (!deleted) {
      return NextResponse.json({ error: "ไม่พบรายวิชา" }, { status: 404 });
    }
    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete schedule entry error:", error);
    return NextResponse.json({ error: "ลบไม่สำเร็จ" }, { status: 500 });
  }
}
