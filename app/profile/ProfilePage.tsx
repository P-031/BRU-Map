// หน้าแก้ไขข้อมูลส่วนตัว + logout
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { signOut, useSession } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";
import { faculties, formStyles, showFacultyForType, userTypes } from "@/lib/profile-options";

type ProfileResponse = {
  fullName: string;
  email: string;
  userType: string;
  role: string;
  faculty: string | null;
  studentId: string | null;
  authProvider: "local" | "google";
  profileComplete: boolean;
};

export default function ProfilePage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status, update } = useSession();
  const isSetup = searchParams.get("setup") === "1"; // มาจาก redirect หลัง login

  const [fullName, setFullName] = useState("");
  const [userType, setUserType] = useState("นักศึกษา");
  const [faculty, setFaculty] = useState("วิทยาศาสตร์");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [profileComplete, setProfileComplete] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);

  const showFaculty = showFacultyForType(userType);

  // โหลดข้อมูล profile จาก API
  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login");
      return;
    }

    if (status !== "authenticated") return;

    async function loadProfile() {
      const response = await fetch("/api/profile");
      if (response.status === 401) {
        router.replace("/login");
        return;
      }

      const data: ProfileResponse = await response.json();
      setFullName(data.fullName);
      setUserType(data.userType);
      setFaculty(data.faculty ?? "วิทยาศาสตร์");
      setStudentId(data.studentId ?? "");
      setEmail(data.email);
      setProfileComplete(data.profileComplete);
      setIsAdmin(data.role === "admin");
      setLoading(false);
    }

    loadProfile();
  }, [status, router]);

  // บันทึกการแก้ไข
  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);

    const response = await fetch("/api/profile", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        userType,
        faculty: showFaculty ? faculty : null,
        studentId,
      }),
    });

    const data = await response.json();
    setSaving(false);

    if (!response.ok) {
      setError(data.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    setProfileComplete(data.profileComplete);
    setSuccess("บันทึกข้อมูลเรียบร้อยแล้ว");
    await update(); // อัปเดต session ให้ profileComplete เปลี่ยน
    router.refresh();
  }

  async function handleLogout() {
    await signOut({ callbackUrl: "/login" });
  }

  if (status === "loading" || loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>กำลังโหลด...</p>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        backgroundColor: "#ffffff",
        padding: "24px 16px",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: "360px", display: "flex", flexDirection: "column" }}>
        <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "20px" }}>
          <Image
            src="/bru-logo.png"
            alt="โลโก้มหาวิทยาลัยราชภัฏบุรีรัมย์"
            width={56}
            height={56}
            priority
            style={{ objectFit: "contain", flexShrink: 0 }}
          />
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#000000", lineHeight: 1.3 }}>
            ข้อมูลส่วนตัว
          </h1>
        </div>

        {/* แจ้งเตือนเมื่อ profile ยังไม่ครบ */}
        {(isSetup || !profileComplete) && (
          <p
            style={{
              margin: "0 0 16px",
              padding: "12px 14px",
              backgroundColor: "#fff8e1",
              border: "1px solid #ffe082",
              borderRadius: "10px",
              fontSize: "14px",
              color: "#5f6368",
            }}
          >
            กรุณากรอกข้อมูลส่วนตัวให้ครบก่อนใช้งาน
          </p>
        )}

        <div
          style={{
            width: "100%",
            border: "1px solid #e8e8e8",
            borderRadius: "12px",
            padding: "20px",
            boxSizing: "border-box",
          }}
        >
          <form style={{ display: "flex", flexDirection: "column", gap: "16px" }} onSubmit={handleSubmit}>
            <label style={formStyles.label}>
              <span style={formStyles.labelText}>ชื่อ-นามสกุล</span>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={formStyles.input}
              />
            </label>

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>ประเภท</span>
              {isAdmin ? (
                <input
                  type="text"
                  value="ผู้ดูแลระบบ"
                  readOnly
                  style={{ ...formStyles.input, backgroundColor: "#f8f9fa", color: "#5f6368" }}
                />
              ) : (
                <select value={userType} onChange={(e) => setUserType(e.target.value)} style={formStyles.input}>
                  {userTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>
              )}
            </label>

            {showFaculty && (
              <label style={formStyles.label}>
                <span style={formStyles.labelText}>คณะ</span>
                <select value={faculty} onChange={(e) => setFaculty(e.target.value)} style={formStyles.input}>
                  {faculties.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>รหัสนักศึกษา / รหัสอาจารย์</span>
              <input
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="เช่น 6601122300 / 00123456"
                style={formStyles.input}
              />
            </label>

            {/* อีเมลแก้ไม่ได้ — ผูกกับ account */}
            <label style={formStyles.label}>
              <span style={formStyles.labelText}>อีเมล</span>
              <input type="email" value={email} disabled style={formStyles.inputDisabled} />
            </label>

            {error && (
              <p style={{ margin: 0, fontSize: "14px", color: "#d93025", textAlign: "center" }}>{error}</p>
            )}
            {success && (
              <p style={{ margin: 0, fontSize: "14px", color: "#188038", textAlign: "center" }}>{success}</p>
            )}

            <button
              type="submit"
              disabled={saving}
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "10px",
                backgroundColor: saving ? "#666666" : "#2d2d2d",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 500,
                cursor: saving ? "not-allowed" : "pointer",
              }}
            >
              {saving ? "กำลังบันทึก..." : "บันทึกข้อมูล"}
            </button>
          </form>
        </div>

        <Link
          href="/"
          style={{
            display: "block",
            marginTop: "16px",
            textAlign: "center",
            fontSize: "14px",
            color: "#000000",
            textDecoration: "underline",
          }}
        >
          กลับไปหน้าแผนที่
        </Link>

        {isAdmin && (
          <Link
            href="/admin/requests"
            style={{
              display: "block",
              marginTop: "12px",
              width: "100%",
              padding: "14px",
              border: "none",
              borderRadius: "10px",
              backgroundColor: "#202124",
              color: "#ffffff",
              fontSize: "15px",
              fontWeight: 500,
              textAlign: "center",
              textDecoration: "none",
              boxSizing: "border-box",
            }}
          >
            Admin — อนุมัติกิจกรรม
          </Link>
        )}

        <button
          type="button"
          onClick={handleLogout}
          style={{
            marginTop: "12px",
            width: "100%",
            padding: "14px",
            border: "1px solid #e0e0e0",
            borderRadius: "10px",
            backgroundColor: "#ffffff",
            color: "#5f6368",
            fontSize: "15px",
            cursor: "pointer",
          }}
        >
          ออกจากระบบ
        </button>
      </div>
    </main>
  );
}
