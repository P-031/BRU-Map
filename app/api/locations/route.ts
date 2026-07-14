// API โหลดสถานที่ทั้งหมด — GET /api/locations (ใส่ marker บนแผนที่)
import { NextResponse } from "next/server";
import { getAllLocations } from "@/lib/locations";

export async function GET() {
  try {
    const locations = await getAllLocations();
    return NextResponse.json({ locations });
  } catch (error) {
    console.error("Get locations error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดสถานที่ได้" }, { status: 500 });
  }
}
