// แผงกิจกรรมแนะนำด้านล่างแผนที่ — ดึงขึ้น/ลงได้
"use client";

import Link from "next/link";
import { useState } from "react";
import { formatActivitySchedule, formatLocationLine } from "@/lib/activity-format";
import { activitiesSheetCollapsedHeight } from "@/lib/map-layout";

export default function ActivitiesBottomSheet({
  activities,
  onSelectActivity,
  onExpandedChange,
}) {
  const [expanded, setExpanded] = useState(false);

  function toggleExpanded() {
    setExpanded((prev) => {
      const next = !prev;
      onExpandedChange?.(next);
      return next;
    });
  }

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 29,
        backgroundColor: "#ffffff",
        borderRadius: "20px 20px 0 0",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.14)",
        height: expanded ? "min(52vh, 420px)" : activitiesSheetCollapsedHeight(),
        paddingBottom: "max(8px, env(safe-area-inset-bottom, 0px))",
        boxSizing: "border-box",
        transition: "height 0.25s ease",
        display: "flex",
        flexDirection: "column",
        overflow: "hidden",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <button
        type="button"
        onClick={toggleExpanded}
        aria-expanded={expanded}
        aria-label={expanded ? "ย่อกิจกรรมแนะนำ" : "ขยายกิจกรรมแนะนำ"}
        style={{
          width: "100%",
          border: "none",
          background: "transparent",
          cursor: "pointer",
          padding: "12px 16px 10px",
          flexShrink: 0,
          boxSizing: "border-box",
        }}
      >
        <div
          style={{
            width: "36px",
            height: "4px",
            borderRadius: "999px",
            backgroundColor: "#dadce0",
            margin: "0 auto 10px",
          }}
        />
        <p
          style={{
            margin: 0,
            fontSize: "15px",
            fontWeight: 600,
            color: "#202124",
            textAlign: "center",
          }}
        >
          กิจกรรมแนะนำ
          {activities.length > 0 && (
            <span style={{ color: "#70757a", fontWeight: 500 }}> · {activities.length}</span>
          )}
        </p>
      </button>

      {expanded && (
        <div
          style={{
            flex: 1,
            overflowY: "auto",
            padding: "4px 16px 20px",
          }}
        >
          {activities.length === 0 ? (
            <div style={{ textAlign: "center", padding: "24px 12px", color: "#70757a", fontSize: "14px" }}>
              <p style={{ margin: "0 0 12px" }}>ยังไม่มีกิจกรรมแนะนำ</p>
              <Link href="/activities/new" style={{ color: "#1a73e8", textDecoration: "none", fontWeight: 500 }}>
                ลงทะเบียนกิจกรรม →
              </Link>
            </div>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
              {activities.map((activity) => (
                <button
                  key={activity.id}
                  type="button"
                  onClick={() => onSelectActivity?.(activity)}
                  style={{
                    textAlign: "left",
                    border: "1px solid #e8eaed",
                    borderRadius: "14px",
                    backgroundColor: "#f8f9fa",
                    padding: "14px 16px",
                    cursor: "pointer",
                  }}
                >
                  <p style={{ margin: 0, fontSize: "15px", fontWeight: 600, color: "#202124" }}>
                    {activity.title}
                  </p>
                  <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#5f6368" }}>
                    {formatActivitySchedule(activity.startAt, activity.endAt)}
                  </p>
                  <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#70757a" }}>
                    {formatLocationLine({
                      location_name: activity.locationName,
                      room_code: activity.roomCode,
                      room_text: activity.roomText,
                      faculty: activity.faculty,
                      requester_name: activity.requesterName,
                    })}
                  </p>
                </button>
              ))}
            </div>
          )}

          <Link
            href="/activities"
            style={{
              display: "block",
              marginTop: "14px",
              textAlign: "center",
              fontSize: "14px",
              color: "#1a73e8",
              textDecoration: "none",
              fontWeight: 500,
            }}
          >
            ดูทั้งหมด →
          </Link>
        </div>
      )}
    </div>
  );
}
