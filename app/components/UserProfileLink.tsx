// ไอคอน user บนแผนที่ — ยังไม่ login ไป /login, login แล้วไป /profile
"use client";

import Link from "next/link";
import { useSession } from "next-auth/react";
import { User } from "lucide-react";

export default function UserProfileLink() {
  const { status } = useSession();
  const href = status === "authenticated" ? "/profile" : "/login";
  const label = status === "authenticated" ? "ข้อมูลส่วนตัว" : "เข้าสู่ระบบ";

  return (
    <Link
      href={href}
      aria-label={label}
      style={{
        display: "flex",
        background: "none",
        border: "none",
        padding: 0,
        cursor: "pointer",
        color: "#5f6368",
        textDecoration: "none",
      }}
    >
      <User size={20} />
    </Link>
  );
}
