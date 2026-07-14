// หน้ารายการกิจกรรมที่อนุมัติแล้ว
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import ActivitiesHeader from "@/app/components/activities/ActivitiesHeader";
import ActivityCard from "@/app/components/activities/ActivityCard";
import type { ActivityItem } from "@/lib/activity-types";

export default function ActivitiesPage() {
  const { status } = useSession();
  const [activities, setActivities] = useState<ActivityItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      const response = await fetch("/api/activity-requests");
      if (response.ok) {
        const data = await response.json();
        setActivities(data.activities ?? []);
      }
      setLoading(false);
    }

    load();
  }, []);

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#f8f9fa",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <ActivitiesHeader
        title="กิจกรรมแนะนำ"
        subtitle="กิจกรรมที่ได้รับการอนุมัติจากผู้ดูแลระบบ"
      />

      <div style={{ padding: "0 20px 32px" }}>
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <Link
            href={status === "authenticated" ? "/activities/my" : "/login"}
            style={{
              fontSize: "14px",
              color: "#1a73e8",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            คำขอของฉัน
          </Link>

          <Link
            href={status === "authenticated" ? "/activities/new" : "/login"}
            style={{
              padding: "10px 18px",
              backgroundColor: "#2d2d2d",
              color: "#ffffff",
              borderRadius: "999px",
              fontSize: "14px",
              fontWeight: 500,
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            + เพิ่มกิจกรรม
          </Link>
        </div>

        {loading && (
          <p style={{ textAlign: "center", color: "#70757a", fontSize: "14px" }}>กำลังโหลด...</p>
        )}

        {!loading && activities.length === 0 && (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #dadce0",
            }}
          >
            <p style={{ margin: "0 0 8px", fontSize: "16px", color: "#3c4043", fontWeight: 500 }}>
              ยังไม่มีกิจกรรมแนะนำ
            </p>
            <p style={{ margin: 0, fontSize: "14px", color: "#70757a" }}>
              เป็นคนแรกที่ลงทะเบียนกิจกรรมของคุณ
            </p>
          </div>
        )}

        <div style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
          {activities.map((activity) => (
            <ActivityCard key={activity.id} activity={activity} />
          ))}
        </div>
      </div>
    </main>
  );
}
