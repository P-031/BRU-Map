// การ์ดแสดงรายวิชาในตารางเรียน — ปุ่มดูแผนที่ / นำทาง / แก้ไข
"use client";

import Link from "next/link";
import { formatScheduleDay, formatScheduleTime } from "@/lib/schedule-types";

export type ScheduleEntryItem = {
  id: number;
  courseCode: string | null;
  courseName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomText: string | null;
  roomId: number | null;
  locationId: number | null;
  locationName: string | null;
  roomCode: string | null;
};

function locationLine(entry: ScheduleEntryItem): string {
  if (entry.roomCode && entry.locationName) {
    return `${entry.locationName} · ${entry.roomCode}`;
  }
  if (entry.locationName) return entry.locationName;
  if (entry.roomText) return entry.roomText;
  return "ยังไม่ระบุสถานที่";
}

export default function ScheduleEntryCard({
  entry,
  highlight = false,
}: {
  entry: ScheduleEntryItem;
  highlight?: boolean;
}) {
  const hasLocation = Boolean(entry.locationId);

  return (
    <article
      style={{
        backgroundColor: highlight ? "#e8f0fe" : "#ffffff",
        border: highlight ? "1px solid #1a73e8" : "1px solid #e8eaed",
        borderRadius: "16px",
        padding: "16px",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", alignItems: "flex-start" }}>
        <div style={{ minWidth: 0 }}>
          {entry.courseCode && (
            <p style={{ margin: "0 0 4px", fontSize: "12px", color: "#70757a", fontWeight: 500 }}>
              {entry.courseCode}
            </p>
          )}
          <h3 style={{ margin: 0, fontSize: "16px", fontWeight: 600, color: "#202124" }}>{entry.courseName}</h3>
          <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#5f6368" }}>
            {formatScheduleDay(entry.dayOfWeek)} · {formatScheduleTime(entry.startTime)}–
            {formatScheduleTime(entry.endTime)}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#70757a" }}>{locationLine(entry)}</p>
        </div>
      </div>

      <div style={{ display: "flex", gap: "8px", marginTop: "14px", flexWrap: "wrap" }}>
        {hasLocation ? (
          <>
            <Link
              href={`/?locationId=${entry.locationId}`}
              style={{
                padding: "10px 16px",
                borderRadius: "999px",
                backgroundColor: "#ffffff",
                border: "1px solid #dadce0",
                color: "#3c4043",
                fontSize: "14px",
                fontWeight: 500,
                textDecoration: "none",
              }}
            >
              ดูบนแผนที่
            </Link>
            <Link
              href={`/?locationId=${entry.locationId}&navigate=1`}
              style={{
                padding: "10px 16px",
                borderRadius: "999px",
                backgroundColor: "#1a73e8",
                color: "#ffffff",
                fontSize: "14px",
                fontWeight: 600,
                textDecoration: "none",
              }}
            >
              นำทาง
            </Link>
          </>
        ) : (
          <span style={{ fontSize: "13px", color: "#ea8600" }}>ยังไม่จับคู่อาคาร — กดแก้ไขเพื่อเลือกอาคาร</span>
        )}
        <Link
          href={`/schedule/${entry.id}/edit`}
          style={{
            padding: "10px 16px",
            borderRadius: "999px",
            backgroundColor: "#ffffff",
            border: "1px solid #dadce0",
            color: "#3c4043",
            fontSize: "14px",
            fontWeight: 500,
            textDecoration: "none",
          }}
        >
          แก้ไข
        </Link>
      </div>
    </article>
  );
}
