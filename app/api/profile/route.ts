// API ข้อมูลส่วนตัว — GET อ่าน / PUT แก้ไข
import { NextResponse } from "next/server";
import { auth } from "@/auth";
import {
  findUserById,
  studentIdExistsForOtherUser,
  toProfileData,
  updateUserProfile,
} from "@/lib/users";
import { labelToRole } from "@/lib/roles";

// ดึง user จาก session ปัจจุบัน
async function getCurrentUser() {
  const session = await auth();
  if (!session?.user?.id) return null;
  return findUserById(Number(session.user.id));
}

// โหลด profile ของ user ที่ login อยู่
export async function GET() {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  return NextResponse.json(toProfileData(user));
}

// บันทึกการแก้ไข profile
export async function PUT(request: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return NextResponse.json({ error: "กรุณาเข้าสู่ระบบ" }, { status: 401 });
  }

  try {
    const body = await request.json();
    const fullName = String(body.fullName ?? "").trim();
    const userType = String(body.userType ?? "");
    const faculty = String(body.faculty ?? "").trim();
    const studentId = String(body.studentId ?? "").trim();

    if (!fullName) {
      return NextResponse.json({ error: "กรุณากรอกชื่อ-นามสกุล" }, { status: 400 });
    }

    // admin ตั้ง role ใน DB โดยตรง — ห้ามเปลี่ยนจากหน้า profile
    const role = user.role === "admin" ? "admin" : labelToRole(userType);
    const showFaculty = role === "student" || role === "teacher";

    if (studentId && (await studentIdExistsForOtherUser(studentId, user.id))) {
      return NextResponse.json({ error: "รหัสนี้ถูกใช้แล้ว" }, { status: 400 });
    }

    await updateUserProfile(user.id, {
      fullName,
      role,
      faculty: showFaculty ? faculty : null,
      studentId: studentId || null,
    });

    const updated = await findUserById(user.id);
    if (!updated) {
      return NextResponse.json({ error: "ไม่พบข้อมูลผู้ใช้" }, { status: 404 });
    }

    return NextResponse.json(toProfileData(updated));
  } catch (error) {
    console.error("Profile update error:", error);
    return NextResponse.json({ error: "เกิดข้อผิดพลาด กรุณาลองใหม่" }, { status: 500 });
  }
}
