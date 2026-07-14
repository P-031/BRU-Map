// หน้าตารางเรียนของฉัน — แสดงรายวิชา กรองตามวัน ปุ่มนำทาง/แก้ไข
"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ActivitiesHeader from "@/app/components/activities/ActivitiesHeader";
import ScheduleEntryCard, { type ScheduleEntryItem } from "@/app/components/schedule/ScheduleEntryCard";
import { THAI_DAY_NAMES } from "@/lib/schedule-types";

function isHappeningNow(entry: ScheduleEntryItem, now: Date): boolean {
  if (now.getDay() !== entry.dayOfWeek) return false;
  const [sh, sm] = entry.startTime.split(":").map(Number);
  const [eh, em] = entry.endTime.split(":").map(Number);
  const start = sh * 60 + sm;
  const end = eh * 60 + em;
  const current = now.getHours() * 60 + now.getMinutes();
  return current >= start && current <= end;
}

function isUpcomingToday(entry: ScheduleEntryItem, now: Date): boolean {
  if (now.getDay() !== entry.dayOfWeek) return false;
  const [sh, sm] = entry.startTime.split(":").map(Number);
  const start = sh * 60 + sm;
  const current = now.getHours() * 60 + now.getMinutes();
  return start > current;
}

export default function SchedulePage() {
  const router = useRouter();
  const { status } = useSession();
  const [entries, setEntries] = useState<ScheduleEntryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterDay, setFilterDay] = useState<number | "all">("all");
  const now = useMemo(() => new Date(), []);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/schedule");
      return;
    }
    if (status !== "authenticated") return;

    async function load() {
      const response = await fetch("/api/schedule");
      if (response.status === 401) {
        router.replace("/login?callbackUrl=/schedule");
        return;
      }
      if (response.ok) {
        const data = await response.json();
        setEntries(data.entries ?? []);
      }
      setLoading(false);
    }

    load();
  }, [status, router]);

  const todayEntries = useMemo(
    () => entries.filter((entry) => entry.dayOfWeek === now.getDay()).sort((a, b) => a.startTime.localeCompare(b.startTime)),
    [entries, now]
  );

  const currentClass = todayEntries.find((entry) => isHappeningNow(entry, now));
  const nextClass = todayEntries.find((entry) => isUpcomingToday(entry, now));

  const visibleEntries = useMemo(() => {
    const list =
      filterDay === "all"
        ? entries
        : entries.filter((entry) => entry.dayOfWeek === filterDay);
    return [...list].sort((a, b) => {
      if (a.dayOfWeek !== b.dayOfWeek) return a.dayOfWeek - b.dayOfWeek;
      return a.startTime.localeCompare(b.startTime);
    });
  }, [entries, filterDay]);

  if (status === "loading" || loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>กำลังโหลด...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#f8f9fa", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <ActivitiesHeader
        title="ตารางเรียนของฉัน"
        subtitle="เลือกวิชาแล้วนำทางไปอาคารเรียนบนแผนที่ BRU"
      />

      <div style={{ padding: "0 20px 32px" }}>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "16px",
            gap: "12px",
            flexWrap: "wrap",
          }}
        >
          <Link href="/" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
            ← กลับแผนที่
          </Link>
          <div style={{ display: "flex", gap: "8px", flexWrap: "wrap" }}>
            {entries.length > 0 && (
              <Link
                href="/schedule/edit"
                style={{
                  padding: "10px 18px",
                  backgroundColor: "#ffffff",
                  color: "#3c4043",
                  border: "1px solid #dadce0",
                  borderRadius: "999px",
                  fontSize: "14px",
                  textDecoration: "none",
                }}
              >
                แก้ไขตารางเรียน
              </Link>
            )}
            <Link
              href="/schedule/upload"
            style={{
              padding: "10px 18px",
              backgroundColor: "#2d2d2d",
              color: "#ffffff",
              borderRadius: "999px",
              fontSize: "14px",
              textDecoration: "none",
            }}
          >
            + นำเข้าตารางเรียน
          </Link>
          </div>
        </div>

        {(currentClass || nextClass) && (
          <section style={{ marginBottom: "20px" }}>
            <h2 style={{ margin: "0 0 10px", fontSize: "15px", color: "#3c4043" }}>วันนี้</h2>
            {currentClass && (
              <div style={{ marginBottom: "10px" }}>
                <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#1a73e8", fontWeight: 600 }}>
                  กำลังเรียน
                </p>
                <ScheduleEntryCard entry={currentClass} highlight />
              </div>
            )}
            {nextClass && !currentClass && (
              <div>
                <p style={{ margin: "0 0 6px", fontSize: "13px", color: "#70757a" }}>คาบถัดไป</p>
                <ScheduleEntryCard entry={nextClass} highlight />
              </div>
            )}
          </section>
        )}

        <div
          style={{
            display: "flex",
            gap: "8px",
            overflowX: "auto",
            marginBottom: "16px",
            paddingBottom: "4px",
          }}
        >
          <button
            type="button"
            onClick={() => setFilterDay("all")}
            style={{
              padding: "8px 14px",
              borderRadius: "999px",
              border: filterDay === "all" ? "1px solid #1a73e8" : "1px solid #dadce0",
              backgroundColor: filterDay === "all" ? "#e8f0fe" : "#fff",
              color: filterDay === "all" ? "#1a73e8" : "#3c4043",
              fontSize: "13px",
              cursor: "pointer",
              whiteSpace: "nowrap",
            }}
          >
            ทั้งหมด
          </button>
          {THAI_DAY_NAMES.map((label, index) => (
            <button
              key={label}
              type="button"
              onClick={() => setFilterDay(index)}
              style={{
                padding: "8px 14px",
                borderRadius: "999px",
                border: filterDay === index ? "1px solid #1a73e8" : "1px solid #dadce0",
                backgroundColor: filterDay === index ? "#e8f0fe" : "#fff",
                color: filterDay === index ? "#1a73e8" : "#3c4043",
                fontSize: "13px",
                cursor: "pointer",
                whiteSpace: "nowrap",
              }}
            >
              {label}
            </button>
          ))}
        </div>

        {visibleEntries.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px 20px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #dadce0",
            }}
          >
            <p style={{ margin: "0 0 12px", color: "#3c4043" }}>ยังไม่มีตารางเรียน</p>
            <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#70757a" }}>
              แคปหน้าจอตารางเรียนแล้วให้ AI อ่านค่าให้อัตโนมัติ
            </p>
            <Link href="/schedule/upload" style={{ color: "#1a73e8", fontSize: "14px" }}>
              นำเข้าตารางเรียน →
            </Link>
          </div>
        ) : (
          <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
            {visibleEntries.map((entry) => (
              <ScheduleEntryCard key={entry.id} entry={entry} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
