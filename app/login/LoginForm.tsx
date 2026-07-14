// ฟอร์ม login ด้วยอีเมล + รหัสผ่าน
"use client";

import Link from "next/link";
import { FormEvent, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

const inputStyle = {
  width: "100%",
  boxSizing: "border-box" as const,
  padding: "12px 14px",
  border: "1px solid #e0e0e0",
  borderRadius: "10px",
  fontSize: "15px",
  color: "#333333",
  outline: "none",
};

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/";
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setLoading(true);

    // เรียก NextAuth credentials provider
    const result = await signIn("credentials", {
      email: email.trim().toLowerCase(),
      password,
      redirect: false,
    });

    setLoading(false);

    if (result?.error) {
      setError("อีเมลหรือรหัสผ่านไม่ถูกต้อง");
      return;
    }

    // ถ้า profile ยังไม่ครบ → ไปหน้า profile ก่อน
    const profileRes = await fetch("/api/profile");
    if (profileRes.ok) {
      const profile = await profileRes.json();
      if (!profile.profileComplete) {
        router.push("/profile?setup=1");
        router.refresh();
        return;
      }
    }

    router.push(callbackUrl.startsWith("/") ? callbackUrl : "/");
    router.refresh();
  }

  return (
    <form style={{ display: "flex", flexDirection: "column", gap: "16px" }} onSubmit={handleSubmit}>
      <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={{ fontSize: "14px", color: "#000000" }}>อีเมล</span>
        <input
          type="email"
          placeholder="you@gmail.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          required
          style={inputStyle}
        />
      </label>

      <label style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
        <span style={{ fontSize: "14px", color: "#000000" }}>รหัสผ่าน</span>
        <input
          type="password"
          placeholder="รหัสผ่าน"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          required
          style={inputStyle}
        />
      </label>

      {error && (
        <p style={{ margin: 0, fontSize: "14px", color: "#d93025", textAlign: "center" }}>{error}</p>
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
        {loading ? "กำลังเข้าสู่ระบบ..." : "เข้าสู่ระบบ"}
      </button>

      <Link
        href="#"
        style={{
          textAlign: "center",
          fontSize: "14px",
          color: "#000000",
          textDecoration: "underline",
        }}
      >
        ลืมรหัสผ่าน
      </Link>

      <Link
        href="/register"
        style={{
          display: "block",
          width: "100%",
          padding: "14px",
          border: "none",
          borderRadius: "10px",
          backgroundColor: "#2d2d2d",
          color: "#ffffff",
          fontSize: "15px",
          fontWeight: 500,
          cursor: "pointer",
          textAlign: "center",
          textDecoration: "none",
          boxSizing: "border-box",
        }}
      >
        ลงทะเบียน
      </Link>
    </form>
  );
}
