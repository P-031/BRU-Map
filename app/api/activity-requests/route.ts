// API กิจกรรม — GET รายการที่อนุมัติแล้ว / POST ยื่นคำขอใหม่ + ส่ง email
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  createActivityRequest,
  getActivityRequestWithDetailsById,
  getApprovedActivityRequests,
  serializeActivity,
} from "@/lib/activity-requests";
import { formatActivitySchedule, formatLocationLine } from "@/lib/activity-format";
import { sendActivitySubmittedEmail, sendAdminNewRequestEmail } from "@/lib/email";
import { findUserById } from "@/lib/users";
import type { UserRole } from "@/lib/roles";

export async function GET() {
  try {
    const activities = await getApprovedActivityRequests();
    return NextResponse.json({
      activities: activities.map(serializeActivity),
    });
  } catch (error) {
    console.error("Get activities error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดกิจกรรมได้" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบก่อนลงทะเบียนกิจกรรม" }, { status: 401 });
  }

  const user = await findUserById(Number(session.user.id));
  if (!user) {
    return NextResponse.json({ error: "ไม่พบข้อมูลผู้ใช้" }, { status: 404 });
  }

  if (user.role === "admin") {
    return NextResponse.json({ error: "บัญชี admin ไม่สามารถยื่นคำขอได้" }, { status: 403 });
  }

  try {
    const body = await request.json();
    const title = String(body.title ?? "").trim();
    const description = String(body.description ?? "").trim() || null;
    const faculty = String(body.faculty ?? "").trim() || null;
    const locationId = body.locationId ? Number(body.locationId) : null;
    const roomId = body.roomId ? Number(body.roomId) : null;
    const roomText = String(body.roomText ?? "").trim() || null;
    const startAt = new Date(String(body.startAt ?? ""));
    const endAt = new Date(String(body.endAt ?? ""));

    if (!title) {
      return NextResponse.json({ error: "กรุณากรอกชื่อกิจกรรม" }, { status: 400 });
    }

    if (!locationId || !Number.isInteger(locationId)) {
      return NextResponse.json({ error: "กรุณาเลือกอาคาร/สถานที่" }, { status: 400 });
    }

    if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
      return NextResponse.json({ error: "กรุณาระบุวันและเวลาให้ครบ" }, { status: 400 });
    }

    if (endAt <= startAt) {
      return NextResponse.json({ error: "เวลาสิ้นสุดต้องหลังเวลาเริ่ม" }, { status: 400 });
    }

    const requestId = await createActivityRequest({
      userId: user.id,
      title,
      description,
      faculty,
      requesterType: user.role as Exclude<UserRole, "admin">,
      locationId,
      roomId: roomId && Number.isInteger(roomId) ? roomId : null,
      roomText,
      startAt,
      endAt,
    });

    const created = await getActivityRequestWithDetailsById(requestId);
    let confirmationEmailSent = false;
    let adminNotified = false;
    let emailNote: string | undefined;

    if (created) {
      const schedule = formatActivitySchedule(created.start_at, created.end_at);
      const locationLine = formatLocationLine({
        location_name: created.location_name,
        room_code: created.room_code,
        room_text: created.room_text,
        faculty: created.faculty,
        requester_name: null,
      });

      const emailPayload = {
        to: created.requester_email,
        requesterName: created.requester_name,
        title: created.title,
        schedule,
        locationLine,
        description: created.description,
      };

      const [userEmail, adminEmail] = await Promise.all([
        sendActivitySubmittedEmail(emailPayload),
        sendAdminNewRequestEmail({ ...emailPayload, requestId }),
      ]);

      confirmationEmailSent = userEmail.sent;
      adminNotified = adminEmail.sent;

      if (!userEmail.sent) {
        emailNote = userEmail.error ?? "ยังไม่ได้ส่งอีเมลยืนยัน";
      }
    }

    return NextResponse.json({
      success: true,
      id: requestId,
      confirmationEmailSent,
      adminNotified,
      emailNote,
    });
  } catch (error) {
    console.error("Create activity request error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด กรุณาลองใหม่" }, { status: 500 });
  }
}
