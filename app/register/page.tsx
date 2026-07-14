// หน้าลงทะเบียนผู้ใช้ใหม่ — ส่งข้อมูลไป POST /api/register
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "12px 14px",
  border: "1px solid #e0e0e0",
  borderRadius: "10px",
  fontSize: "15px",
  color: "#333333",
  outline: "none",
  backgroundColor: "#ffffff",
};

const labelStyle = {
  display: "flex",
  flexDirection: "column" as const,
  gap: "8px",
};

const labelTextStyle = {
  fontSize: "14px",
  color: "#000000",
};

const userTypes = ["นักศึกษา", "อาจารย์", "บุคลากร", "บุคคลภายนอก"];

const faculties = [
  "วิทยาศาสตร์",
  "มนุษยศาสตร์และสังคมศาสตร์",
  "ครุศาสตร์",
  "วิทยาการจัดการ",
  "พยาบาลศาสตร์",
  "เทคโนโลยีอุตสาหกรรม",
  "เทคโนโลยีการเกษตร",
];

export default function RegisterPage() {
  const router = useRouter();
  const [userType, setUserType] = useState("นักศึกษา");
  const [faculty, setFaculty] = useState("วิทยาศาสตร์");
  const [fullName, setFullName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const showFaculty = userType === "นักศึกษา" || userType === "อาจารย์";

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    const response = await fetch("/api/register", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        fullName,
        userType,
        faculty: showFaculty ? faculty : null,
        studentId,
        email,
        password,
        confirmPassword,
      }),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    router.push("/login");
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
      <div
        style={{
          width: "100%",
          maxWidth: "360px",
          display: "flex",
          flexDirection: "column",
        }}
      >
        {/* โลโก้ + หัวข้อ เรียงข้างกัน */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <Image
            src="/bru-logo.png"
            alt="โลโก้มหาวิทยาลัยราชภัฏบุรีรัมย์"
            width={56}
            height={56}
            priority
            style={{ objectFit: "contain", flexShrink: 0 }}
          />
          <h1
            style={{
              margin: 0,
              fontSize: "22px",
              fontWeight: 700,
              color: "#000000",
              lineHeight: 1.3,
            }}
          >
            ลงทะเบียน BRU MAP
          </h1>
        </div>

        {/* กรอบฟอร์มลงทะเบียน */}
        <div
          style={{
            width: "100%",
            border: "1px solid #e8e8e8",
            borderRadius: "12px",
            padding: "20px",
            boxSizing: "border-box",
          }}
        >
          <form
            style={{ display: "flex", flexDirection: "column", gap: "16px" }}
            onSubmit={handleSubmit}
          >
            {/* ชื่อ-นามสกุล */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>ชื่อ-นามสกุล</span>
              <input
                type="text"
                placeholder="เช่น นายสมชาย ใจดี"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

            {/* ประเภท */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>ประเภท</span>
              <select
                value={userType}
                onChange={(e) => setUserType(e.target.value)}
                style={inputStyle}
              >
                {userTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </label>

            {/* คณะ — แสดงเฉพาะนักศึกษาและอาจารย์ */}
            {showFaculty && (
              <label style={labelStyle}>
                <span style={labelTextStyle}>คณะ</span>
                <select
                  value={faculty}
                  onChange={(e) => setFaculty(e.target.value)}
                  style={inputStyle}
                >
                  {faculties.map((item) => (
                    <option key={item} value={item}>
                      {item}
                    </option>
                  ))}
                </select>
              </label>
            )}

            {/* รหัสนักศึกษา */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>รหัสนักศึกษา / รหัสอาจารย์</span>
              <input
                type="text"
                placeholder="เช่น 6601122300 / 00123456"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                style={inputStyle}
              />
            </label>

            {/* อีเมล */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>อีเมล</span>
              <input
                type="email"
                placeholder="you.egmail@gmail.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                style={inputStyle}
              />
            </label>

            {/* รหัสผ่าน */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>รหัสผ่าน</span>
              <input
                type="password"
                placeholder="อย่างน้อย 6 ตัว"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={6}
                style={inputStyle}
              />
            </label>

            {/* ยืนยันรหัสผ่าน */}
            <label style={labelStyle}>
              <span style={labelTextStyle}>ยืนยันรหัสผ่าน</span>
              <input
                type="password"
                placeholder="พิมพ์รหัสผ่านอีกครั้ง"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={6}
                style={inputStyle}
              />
            </label>

            {error && (
              <p style={{ margin: 0, fontSize: "14px", color: "#d93025", textAlign: "center" }}>
                {error}
              </p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                marginTop: "4px",
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "10px",
                backgroundColor: loading ? "#666666" : "#2d2d2d",
                color: "#ffffff",
                fontSize: "15px",
                fontWeight: 500,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "กำลังลงทะเบียน..." : "ลงทะเบียน"}
            </button>
          </form>
        </div>

        {/* ลิงก์กลับไปหน้า login */}
        <p
          style={{
            marginTop: "16px",
            textAlign: "center",
            fontSize: "14px",
            color: "#000000",
          }}
        >
          มีบัญชีอยู่แล้ว?{" "}
          <Link href="/login" style={{ color: "#000000", textDecoration: "underline" }}>
            เข้าสู่ระบบ
          </Link>
        </p>
      </div>
    </main>
  );
}
