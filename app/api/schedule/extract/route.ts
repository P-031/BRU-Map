// API อ่านตารางเรียนจากรูปด้วย Gemini — POST multipart/form-data (field: image)
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { extractScheduleFromImage } from "@/lib/schedule-extract";

const MAX_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "image/gif"]);

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  try {
    const formData = await request.formData();
    const file = formData.get("image");

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "กรุณาเลือกรูปตารางเรียน" }, { status: 400 });
    }

    if (!ALLOWED_TYPES.has(file.type)) {
      return NextResponse.json({ error: "รองรับเฉพาะ JPG, PNG, WEBP" }, { status: 400 });
    }

    if (file.size > MAX_BYTES) {
      return NextResponse.json({ error: "ไฟล์ใหญ่เกิน 8 MB" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const { entries, rawText } = await extractScheduleFromImage(buffer, file.type);

    return NextResponse.json({
      entries,
      count: entries.length,
      rawText,
    });
  } catch (error) {
    console.error("Extract schedule error:", error);
    const message = error instanceof Error ? error.message : "อ่านตารางเรียนไม่สำเร็จ";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
