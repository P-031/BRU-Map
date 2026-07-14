// หน้า admin — อนุมัติ/ปฏิเสธคำขอกิจกรรม
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import AdminRequestCard from "@/app/components/admin/AdminRequestCard";
import type { ActivityItem } from "@/lib/activity-types";

export default function AdminRequestsPage() {
  const router = useRouter();
  const { data: session, status } = useSession();
  const [requests, setRequests] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [emailConfigured, setEmailConfigured] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/admin/requests");
      return;
    }

    if (status !== "authenticated") return;

    if (session.user.role !== "admin") {
      router.replace("/");
      return;
    }

    async function load() {
      const response = await fetch("/api/admin/activity-requests");
      if (response.status === 403) {
        router.replace("/");
        return;
      }
      if (!response.ok) {
        setError("ไม่สามารถโหลดคำขอได้");
        setLoading(false);
        return;
      }

      const data = await response.json();
      setRequests(data.requests ?? []);
      setEmailConfigured(Boolean(data.email?.configured));
      setLoading(false);
    }

    load();
  }, [status, session, router]);

  function handleReviewed(id: number) {
    setRequests((prev) => prev.filter((item) => item.id !== id));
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
        backgroundColor: "#f8f9fa",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div
        style={{
          backgroundColor: "#202124",
          color: "#ffffff",
          padding: "20px",
        }}
      >
        <div style={{ maxWidth: "720px", margin: "0 auto" }}>
          <Link href="/" style={{ fontSize: "14px", color: "#8ab4f8", textDecoration: "none" }}>
            ← กลับหน้าแผนที่
          </Link>
          <h1 style={{ margin: "12px 0 4px", fontSize: "24px", fontWeight: 700 }}>Admin — อนุมัติกิจกรรม</h1>
          <p style={{ margin: 0, fontSize: "14px", color: "#bdc1c6" }}>
            ตรวจสอบคำขอและส่งผลทางอีเมลให้ผู้ยื่น
          </p>
        </div>
      </div>

      <div style={{ maxWidth: "720px", margin: "0 auto", padding: "24px 20px 40px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: "20px",
          }}
        >
          <p style={{ margin: 0, fontSize: "15px", color: "#3c4043", fontWeight: 600 }}>
            รออนุมัติ {requests.length} รายการ
          </p>
          <Link href="/activities" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
            ดูกิจกรรมที่เผยแพร่แล้ว
          </Link>
        </div>

        {error && <p style={{ color: "#d93025", fontSize: "14px" }}>{error}</p>}

        {!emailConfigured && (
          <div
            style={{
              marginBottom: "16px",
              padding: "14px 16px",
              backgroundColor: "#fff8e1",
              border: "1px solid #ffe082",
              borderRadius: "12px",
              fontSize: "14px",
              color: "#5f6368",
              lineHeight: 1.5,
            }}
          >
            SMTP ยังไม่ได้ตั้งค่า — อนุมัติ/ปฏิเสธได้ แต่จะยังไม่ส่งอีเมลจริง ตั้งค่าใน <code>.env.local</code> แล้วรัน{" "}
            <code>node scripts/test-email.mjs your@email.com</code>
          </div>
        )}

        {requests.length === 0 && !error && (
          <div
            style={{
              textAlign: "center",
              padding: "48px 20px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #dadce0",
            }}
          >
            <p style={{ margin: 0, fontSize: "16px", color: "#3c4043" }}>ไม่มีคำขอรออนุมัติ</p>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {requests.map((request) => (
            <AdminRequestCard key={request.id} request={request} onReviewed={handleReviewed} />
          ))}
        </div>
      </div>
    </main>
  );
}
