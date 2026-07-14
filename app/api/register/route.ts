// API ลงทะเบียนผู้ใช้ใหม่ — POST /api/register
import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { createLocalUser, emailExists, studentIdExists } from "@/lib/users";
import { labelToRole } from "@/lib/roles";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const userType = String(body.userType ?? "");
    const faculty = String(body.faculty ?? "").trim();
    const studentId = String(body.studentId ?? "").trim();
    const email = String(body.email ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");

    // ตรวจข้อมูลจำเป็น
    if (!fullName || !email || !password) {
      return NextResponse.json({ error: "กรุณากรอกข้อมูลให้ครบ" }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ error: "รหัสผ่านต้องมีอย่างน้อย 6 ตัว" }, { status: 400 });
    }

    if (password !== confirmPassword) {
      return NextResponse.json({ error: "รหัสผ่านไม่ตรงกัน" }, { status: 400 });
    }

    const role = labelToRole(userType);
    const showFaculty = role === "student" || role === "teacher";

    // ตรวจอีเมลและรหัสซ้ำ
    if (await emailExists(email)) {
      return NextResponse.json({ error: "อีเมลนี้ถูกใช้แล้ว" }, { status: 400 });
    }

    if (studentId && (await studentIdExists(studentId))) {
      return NextResponse.json({ error: "รหัสนี้ถูกใช้แล้ว" }, { status: 400 });
    }

    // เข้ารหัสผ่านแล้วบันทึกลง DB
    const passwordHash = await bcrypt.hash(password, 10);

    await createLocalUser({
      username: email.slice(0, 50),
      email,
      passwordHash,
      fullName,
      role,
      faculty: showFaculty ? faculty : null,
      studentId: studentId || null,
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Register error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด กรุณาลองใหม่" }, { status: 500 });
  }
}
