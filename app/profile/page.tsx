// หน้า profile — wrapper ใช้ Suspense เพราะ ProfilePage อ่าน searchParams
import type { Metadata } from "next";
import { Suspense } from "react";
import ProfilePage from "./ProfilePage";

export const metadata: Metadata = {
  title: "ข้อมูลส่วนตัว | BRU MAP",
};

export default function Page() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p style={{ fontFamily: "Arial, Helvetica, sans-serif" }}>กำลังโหลด...</p>
        </main>
      }
    >
      <ProfilePage />
    </Suspense>
  );
}
