// หน้าคำขอกิจกรรมของตัวเอง — ดูสถานะรออนุมัติ
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ActivitiesHeader from "@/app/components/activities/ActivitiesHeader";
import ActivityCard from "@/app/components/activities/ActivityCard";
import type { ActivityItem } from "@/lib/activity-types";

export default function MyActivitiesPage() {
  const router = useRouter();
  const { status } = useSession();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/activities/my");
      return;
    }

    if (status !== "authenticated") return;

    async function load() {
      const response = await fetch("/api/activity-requests/my");
      if (response.status === 401) {
        router.replace("/login?callbackUrl=/activities/my");
        return;
      }
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities ?? []);
      }
      setLoading(false);
    }

    load();
  }, [status, router]);

  if (status === "loading" || loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>กำลังโหลด...</p>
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
      <ActivitiesHeader
        title="คำขอของฉัน"
        subtitle="ติดตามสถานะการอนุมัติจาก admin — คำขอไม่อนุมัติจะหายจากรายการหลัง 1 วัน"
      />

      <div style={{ padding: "0 20px 32px" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
          <Link href="/activities" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
            ← กิจกรรมแนะนำ
          </Link>
          <Link
            href="/activities/new"
            style={{
              padding: "10px 18px",
              backgroundColor: "#2d2d2d",
              color: "#ffffff",
              borderRadius: "999px",
              fontSize: "14px",
              textDecoration: "none",
            }}
          >
            + เพิ่มกิจกรรม
          </Link>
        </div>

        {activities.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #dadce0",
            }}
          >
            <p style={{ margin: "0 0 12px", color: "#3c4043" }}>ยังไม่มีคำขอ</p>
            <Link href="/activities/new" style={{ color: "#1a73e8", fontSize: "14px" }}>
              ลงทะเบียนกิจกรรมแรก →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            {activities.map((activity) => (
              <ActivityCard key={activity.id} activity={activity} showStatus />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
