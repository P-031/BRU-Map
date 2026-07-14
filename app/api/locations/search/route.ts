// API ค้นหาสถานที่ — GET /api/locations/search?q=คำค้นหา
import { NextResponse } from "next/server";
import { searchLocations } from "@/lib/locations";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const query = searchParams.get("q")?.trim() ?? "";

    if (!query) {
      return NextResponse.json({ error: "กรุณาระบุคำค้นหา" }, { status: 400 });
    }

    const locations = await searchLocations(query);
    return NextResponse.json({ query, locations });
  } catch (error) {
    console.error("Search locations error:", error);
    return NextResponse.json({ error: "ไม่สามารถค้นหาสถานที่ได้" }, { status: 500 });
  }
}
