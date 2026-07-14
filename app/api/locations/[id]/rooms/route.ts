// API ห้องตาม location id — GET /api/locations/[id]/rooms
import { NextResponse } from "next/server";
import type { RowDataPacket } from "mysql2";
import pool from "@/lib/db";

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

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, code, name, capacity
       FROM rooms
       WHERE location_id = ?
       ORDER BY code ASC`,
      [locationId]
    );

    return NextResponse.json({ rooms: rows });
  } catch (error) {
    console.error("Get rooms error:", error);
    return NextResponse.json({ error: "ไม่สามารถโหลดห้องได้" }, { status: 500 });
  }
}
