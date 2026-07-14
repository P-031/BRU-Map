// ปุ่ม login ด้วย Google OAuth
"use client";

import Image from "next/image";
import { signIn } from "next-auth/react";

const buttonStyle = {
  marginTop: "20px",
  width: "100%",
  padding: "14px 16px",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "12px",
  border: "1px solid #e0e0e0",
  borderRadius: "10px",
  backgroundColor: "#ffffff",
  color: "#5f6368",
  fontSize: "15px",
  cursor: "pointer",
} as const;

export default function GoogleSignInButton() {
  return (
    <button
      type="button"
      style={buttonStyle}
      onClick={() => signIn("google", { callbackUrl: "/" })}
    >
      <Image
        src="/google-icon.png"
        alt=""
        width={20}
        height={20}
        aria-hidden
      />
      เข้าสู่ระบบด้วย Google
    </button>
  );
}
