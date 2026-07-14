// API admin — GET รายการรออนุมัติ
import { NextResponse } from "next/server";
import { getPendingActivityRequests, serializeActivity } from "@/lib/activity-requests";
import { getEmailConfigStatus } from "@/lib/email";
import { requireAdmin } from "@/lib/require-admin";

export async function GET() {
  const admin = await requireAdmin();
  if (!admin) {
    return NextResponse.json({ error: "ไม่มีสิทธิ์เข้าถึง" }, { status: 403 });
  }

  try {
    const requests = await getPendingActivityRequests();
    return NextResponse.json({
      requests: requests.map(serializeActivity),
      email: getEmailConfigStatus(),
    });
  } catch (error) {
    console.error("Admin get requests error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดคำขอได้" }, { status: 500 });
  }
}
