// ค่า role ที่เก็บใน database (ภาษาอังกฤษ)
export type UserRole = "student" | "teacher" | "staff" | "external" | "admin";

// role ที่เลือกได้ในหน้าลงทะเบียน/แก้ profile (ไม่รวม admin)
export type RegisterableRole = Exclude<UserRole, "admin">;

// แปลง role เป็นข้อความไทยที่แสดงในฟอร์ม
export const roleLabels: Record<UserRole, string> = {
  student: "นักศึกษา",
  teacher: "อาจารย์",
  staff: "บุคลากร",
  external: "บุคคลภายนอก",
  admin: "ผู้ดูแลระบบ",
};

// แปลงจาก label ในฟอร์ม → role ใน DB
export function labelToRole(label: string): RegisterableRole {
  const entry = Object.entries(roleLabels).find(([, value]) => value === label);
  const role = (entry?.[0] as UserRole) ?? "external";
  if (role === "admin") return "external";
  return role;
}

// แปลงจาก role ใน DB → label ไทย
export function roleToLabel(role: UserRole): string {
  return roleLabels[role] ?? roleLabels.external;
}

// ตรวจว่าเป็น admin หรือไม่
export function isAdminRole(role: UserRole): boolean {
  return role === "admin";
}
