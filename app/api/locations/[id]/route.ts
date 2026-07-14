// API รายละเอียดสถานที่ — GET /api/locations/[id] (bottom sheet)
import { NextResponse } from "next/server";
import { getLocationById } from "@/lib/locations";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(_request: Request, context: RouteContext) {
  try {
    const { id } = await context.params;
    const locationId = Number(id);

    if (!Number.isInteger(locationId) || locationId <= 0) {
      return NextResponse.json({ error: "รหัสสถานที่ไม่ถูกต้อง" }, { status: 400 });
    }

    const location = await getLocationById(locationId);
    if (!location) {
      return NextResponse.json({ error: "ไม่พบสถานที่" }, { status: 404 });
    }

    return NextResponse.json({ location });
  } catch (error) {
    console.error("Get location detail error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดรายละเอียดสถานที่ได้" }, { status: 500 });
  }
}
