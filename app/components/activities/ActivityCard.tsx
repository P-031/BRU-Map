// การ์ดแสดงกิจกรรม — ใช้ในหน้ารายการและคำขอของฉัน
"use client";

import Link from "next/link";
import {
  formatActivitySchedule,
  formatLocationLine,
  getStaticMapUrl,
  statusColors,
  statusLabels,
} from "@/lib/activity-format";
import type { ActivityItem } from "@/lib/activity-types";

export default function ActivityCard({
  activity,
  showStatus = false,
}: {
  activity: ActivityItem;
  showStatus?: boolean;
}) {
  const mapUrl =
    activity.latitude != null && activity.longitude != null
      ? getStaticMapUrl(activity.latitude, activity.longitude)
      : null;

  const locationLine = formatLocationLine({
    location_name: activity.locationName,
    room_code: activity.roomCode,
    room_text: activity.roomText,
    faculty: activity.faculty,
    requester_name: showStatus ? null : activity.requesterName,
  });

  return (
    <article
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        overflow: "hidden",
        boxShadow: "0 2px 12px rgba(0,0,0,0.08)",
        border: "1px solid #f0f0f0",
      }}
    >
      {mapUrl ? (
        <img
          src={mapUrl}
          alt={activity.title}
          style={{ width: "100%", height: "160px", objectFit: "cover", display: "block" }}
        />
      ) : (
        <div
          style={{
            width: "100%",
            height: "160px",
            backgroundColor: "#e8eaed",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "#70757a",
            fontSize: "14px",
          }}
        >
          ไม่มีแผนที่
        </div>
      )}

      <div style={{ padding: "16px" }}>
        <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: "12px" }}>
          <h3
            style={{
              margin: 0,
              fontSize: "17px",
              fontWeight: 600,
              color: "#202124",
              lineHeight: 1.4,
              flex: 1,
            }}
          >
            {activity.title}
          </h3>
          {showStatus && (
            <span
              style={{
                fontSize: "12px",
                fontWeight: 600,
                color: statusColors[activity.status] ?? "#5f6368",
                whiteSpace: "nowrap",
                padding: "4px 10px",
                backgroundColor: "#f8f9fa",
                borderRadius: "999px",
              }}
            >
              {statusLabels[activity.status] ?? activity.status}
            </span>
          )}
        </div>

        <p style={{ margin: "8px 0 0", fontSize: "14px", color: "#5f6368", lineHeight: 1.5 }}>
          {locationLine}
        </p>

        <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#3c4043", fontWeight: 500 }}>
          {formatActivitySchedule(activity.startAt, activity.endAt)}
        </p>

        {activity.description && (
          <p
            style={{
              margin: "10px 0 0",
              fontSize: "13px",
              color: "#70757a",
              lineHeight: 1.5,
              display: "-webkit-box",
              WebkitLineClamp: 2,
              WebkitBoxOrient: "vertical",
              overflow: "hidden",
            }}
          >
            {activity.description}
          </p>
        )}

        {showStatus && activity.status === "rejected" && activity.adminNote && (
          <p style={{ margin: "10px 0 0", fontSize: "13px", color: "#d93025" }}>
            เหตุผล: {activity.adminNote}
          </p>
        )}

        {!showStatus && activity.latitude != null && activity.longitude != null && (
          <Link
            href={`/?lat=${activity.latitude}&lng=${activity.longitude}`}
            style={{
              display: "inline-block",
              marginTop: "12px",
              fontSize: "13px",
              color: "#1a73e8",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            ดูบนแผนที่ →
          </Link>
        )}
      </div>
    </article>
  );
}
