// การ์ดคำขอรอ admin อนุมัติ
"use client";

import { useState } from "react";
import { formatActivitySchedule, formatLocationLine } from "@/lib/activity-format";
import type { ActivityItem } from "@/lib/activity-types";
import { roleToLabel } from "@/lib/roles";

type AdminRequestCardProps = {
  request: ActivityItem;
  onReviewed: (id: number) => void;
};

export default function AdminRequestCard({ request, onReviewed }: AdminRequestCardProps) {
  const [adminNote, setAdminNote] = useState("");
  const [loading, setLoading] = useState<"approved" | "rejected" | null>(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const locationLine = formatLocationLine({
    location_name: request.locationName,
    room_code: request.roomCode,
    room_text: request.roomText,
    faculty: request.faculty,
    requester_name: request.requesterName,
  });

  async function handleReview(status: "approved" | "rejected") {
    setLoading(status);
    setError("");
    setMessage("");

    const response = await fetch(`/api/admin/activity-requests/${request.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status, adminNote }),
    });

    const data = await response.json();
    setLoading(null);

    if (!response.ok) {
      setError(data.error ?? "เกิดข้อผิดพลาด");
      return;
    }

    setMessage(
      status === "approved"
        ? data.emailSent
          ? "อนุมัติแล้ว และส่งอีเมลแจ้งผู้ขอแล้ว"
          : `อนุมัติแล้ว (ยังไม่ได้ส่งอีเมล${data.emailError ? `: ${data.emailError}` : ""})`
        : data.emailSent
          ? "ปฏิเสธแล้ว และส่งอีเมลแจ้งผู้ขอแล้ว"
          : `ปฏิเสธแล้ว (ยังไม่ได้ส่งอีเมล${data.emailError ? `: ${data.emailError}` : ""})`
    );

    setTimeout(() => onReviewed(request.id), 1200);
  }

  return (
    <article
      style={{
        backgroundColor: "#ffffff",
        borderRadius: "16px",
        padding: "20px",
        border: "1px solid #e8eaed",
        boxShadow: "0 2px 8px rgba(0,0,0,0.04)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", gap: "12px", marginBottom: "12px" }}>
        <div>
          <h3 style={{ margin: 0, fontSize: "18px", fontWeight: 600, color: "#202124" }}>{request.title}</h3>
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#70757a" }}>
            {request.requesterName ?? "ไม่ระบุชื่อ"} · {request.requesterEmail}
          </p>
          <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#9334e6" }}>
            {roleToLabel(request.requesterType as "student" | "teacher" | "staff" | "external")}
          </p>
        </div>
        <span
          style={{
            fontSize: "12px",
            fontWeight: 600,
            color: "#f9ab00",
            backgroundColor: "#fef7e0",
            padding: "6px 12px",
            borderRadius: "999px",
            height: "fit-content",
            whiteSpace: "nowrap",
          }}
        >
          รออนุมัติ
        </span>
      </div>

      <p style={{ margin: "0 0 6px", fontSize: "14px", color: "#5f6368" }}>{locationLine}</p>
      <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#3c4043", fontWeight: 500 }}>
        {formatActivitySchedule(request.startAt, request.endAt)}
      </p>

      {request.description && (
        <p
          style={{
            margin: "0 0 16px",
            fontSize: "14px",
            color: "#3c4043",
            lineHeight: 1.5,
            padding: "12px",
            backgroundColor: "#f8f9fa",
            borderRadius: "10px",
          }}
        >
          {request.description}
        </p>
      )}

      <label style={{ display: "flex", flexDirection: "column", gap: "8px", marginBottom: "16px" }}>
        <span style={{ fontSize: "14px", color: "#202124" }}>หมายเหตุถึงผู้ขอ (ไม่บังคับ)</span>
        <textarea
          value={adminNote}
          onChange={(e) => setAdminNote(e.target.value)}
          placeholder="เช่น กรุณาแจ้งรายละเอียดเพิ่มเติม / เหตุผลที่ไม่อนุมัติ"
          rows={3}
          style={{
            width: "100%",
            boxSizing: "border-box",
            padding: "12px 14px",
            border: "1px solid #e0e0e0",
            borderRadius: "10px",
            fontSize: "14px",
            fontFamily: "inherit",
            resize: "vertical",
          }}
        />
      </label>

      {error && <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#d93025" }}>{error}</p>}
      {message && <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#188038" }}>{message}</p>}

      <div style={{ display: "flex", gap: "10px" }}>
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleReview("approved")}
          style={{
            flex: 1,
            padding: "12px",
            border: "none",
            borderRadius: "10px",
            backgroundColor: loading === "approved" ? "#666" : "#188038",
            color: "#ffffff",
            fontSize: "15px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading === "approved" ? "กำลังอนุมัติ..." : "อนุมัติ"}
        </button>
        <button
          type="button"
          disabled={loading !== null}
          onClick={() => handleReview("rejected")}
          style={{
            flex: 1,
            padding: "12px",
            border: "1px solid #dadce0",
            borderRadius: "10px",
            backgroundColor: loading === "rejected" ? "#f1f3f4" : "#ffffff",
            color: "#d93025",
            fontSize: "15px",
            fontWeight: 600,
            cursor: loading ? "not-allowed" : "pointer",
          }}
        >
          {loading === "rejected" ? "กำลังปฏิเสธ..." : "ไม่อนุมัติ"}
        </button>
      </div>
    </article>
  );
}
