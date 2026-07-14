// API คำขอกิจกรรมของตัวเอง
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { getActivityRequestsByUserId, serializeActivity } from "@/lib/activity-requests";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  try {
    const activities = await getActivityRequestsByUserId(Number(session.user.id));
    return NextResponse.json({
      activities: activities.map(serializeActivity),
    });
  } catch (error) {
    console.error("Get my activities error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดคำขอได้" }, { status: 500 });
  }
}
