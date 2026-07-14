// ดึง component สำหรับแสดงรูป ลิงก์ และ type ของ metadata มาใช้
import Image from "next/image";
import type { Metadata } from "next";
import { Suspense } from "react";
import GoogleSignInButton from "./GoogleSignInButton";
import LoginForm from "./LoginForm";

// ตั้งชื่อแท็บเบราว์เซอร์ตอนเปิดหน้านี้
export const metadata: Metadata = {
  title: "เข้าสู่ระบบ | BRU MAP",
};

// หน้า login หลัก แสดงที่ /login
export default function LoginPage() {
  return (
    // พื้นหลังเต็มจอ จัดให้ทุกอย่างอยู่กลางหน้าจอ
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
      {/* กล่องรวมทุกอย่าง กว้างสุด 360px เหมือนหน้าจอมือถือ */}
      <div
        style={{
          width: "100%",
          maxWidth: "360px",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
        }}
      >
        {/* โลโก้มหาวิทยาลัย อยู่ในโฟลเดอร์ public */}
        <Image
          src="/bru-logo.png"
          alt="โลโก้มหาวิทยาลัยราชภัฏบุรีรัมย์"
          width={120}
          height={120}
          priority
          style={{ objectFit: "contain" }}
        />

        {/* ชื่อแอป */}
        <h1
          style={{
            margin: "16px 0 24px",
            fontSize: "28px",
            fontWeight: 700,
            letterSpacing: "0.04em",
            color: "#000000",
          }}
        >
          BRU MAP
        </h1>

        {/* กรอบครอบฟอร์ม login */}
        <div
          style={{
            width: "100%",
            border: "1px solid #e8e8e8",
            borderRadius: "12px",
            padding: "20px",
            boxSizing: "border-box",
          }}
        >
          <Suspense fallback={<p style={{ textAlign: "center" }}>กำลังโหลด...</p>}>
            <LoginForm />
          </Suspense>
        </div>

        {/* ปุ่ม login ด้วย Google */}
        <GoogleSignInButton />
      </div>
    </main>
  );
}
