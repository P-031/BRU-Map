// API admin — PATCH อนุมัติ/ปฏิเสธ + ส่ง email
import { NextResponse } from "next/server";
import {
  getActivityRequestWithDetailsById,
  reviewActivityRequest,
  serializeActivity,
} from "@/lib/activity-requests";
import { formatActivitySchedule, formatLocationLine } from "@/lib/activity-format";
import { sendActivityReviewEmail } from "@/lib/email";
import { requireAdmin } from "@/lib/require-admin";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: Request, context: RouteContext) {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึง" }, { status: 403 });
  }

  try {
    const { id } = await context.params;
    const requestId = Number(id);

    if (!Number.isInteger(requestId) || requestId <= 0) {
      return NextResponse.json({ error: "รหัสคำขอไม่ถูกต้อง" }, { status: 400 });
    }

    const body = await request.json();
    const status = String(body.status ?? "");
    const adminNote = String(body.adminNote ?? "").trim() || null;

    if (status !== "approved" && status !== "rejected") {
      return NextResponse.json({ error: "สถานะไม่ถูกต้อง" }, { status: 400 });
    }

    const existing = await getActivityRequestWithDetailsById(requestId);
    if (!existing) {
      return NextResponse.json({ error: "ไม่พบคำขอ" }, { status: 404 });
    }

    if (existing.status !== "pending") {
      return NextResponse.json({ error: "คำขอนี้ถูกตัดสินแล้ว" }, { status: 400 });
    }

    const updated = await reviewActivityRequest({
      requestId,
      adminId: admin.id,
      status,
      adminNote,
    });

    if (!updated) {
      return NextResponse.json({ error: "ไม่สามารถอัปเดตคำขอได้" }, { status: 409 });
    }

    const schedule = formatActivitySchedule(existing.start_at, existing.end_at);
    const locationLine = formatLocationLine({
      location_name: existing.location_name,
      room_code: existing.room_code,
      room_text: existing.room_text,
      faculty: existing.faculty,
      requester_name: null,
    });

    let emailSent = false;
    let emailError: string | undefined;
    try {
      const emailResult = await sendActivityReviewEmail({
        to: existing.requester_email,
        requesterName: existing.requester_name,
        title: existing.title,
        status,
        adminNote,
        schedule,
        locationLine,
      });
      emailSent = emailResult.sent;
      emailError = emailResult.error;
    } catch (emailErr) {
      console.error("Send review email error:", emailErr);
      emailError = "ส่งอีเมลไม่สำเร็จ";
    }

    const refreshed = await getActivityRequestWithDetailsById(requestId);

    return NextResponse.json({
      success: true,
      emailSent,
      emailError,
      request: refreshed ? serializeActivity(refreshed) : null,
    });
  } catch (error) {
    console.error("Admin review error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด กรุณาลองใหม่" }, { status: 500 });
  }
}
