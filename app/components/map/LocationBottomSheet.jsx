// แผงรายละเอียดสถานที่ด้านล่าง (bottom sheet) + กิจกรรม + ลงทะเบียน
"use client";

import Link from "next/link";
import { CalendarDays, Navigation, Route, X } from "lucide-react";
import { useSession } from "next-auth/react";
import { formatActivitySchedule, formatLocationLine } from "@/lib/activity-format";
import { formatOpenHours } from "@/lib/location-hours";

export default function LocationBottomSheet({ location, activities = [], onClose, onNavigate }) {
  const { status } = useSession();

  if (!location) return null;

  const isGate = location.type === "gate" || location.icon_type === "gate";
  const hoursText = formatOpenHours(location.open_time, location.close_time);
  const registerHref =
    status === "authenticated"
      ? `/activities/new?locationId=${location.id}`
      : `/login?callbackUrl=${encodeURIComponent(`/activities/new?locationId=${location.id}`)}`;

  const images = [
    ...(location.image_url ? [location.image_url] : []),
    ...location.images.map((image) => image.image_url),
  ];

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 30,
        backgroundColor: "#ffffff",
        borderRadius: "20px 20px 0 0",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.15)",
        maxHeight: "55vh",
        overflowY: "auto",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "18px 18px 12px",
          gap: "12px",
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 600,
              color: "#202124",
              lineHeight: 1.4,
            }}
          >
            {location.name}
          </h2>
          {isGate && (
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#9334e6", fontWeight: 500 }}>
              ประตูทางเข้า-ออก
            </p>
          )}
          <p
            style={{
              margin: "8px 0 0",
              fontSize: "14px",
              color: location.is_open ? "#188038" : "#d93025",
              fontWeight: 500,
            }}
          >
            {location.is_open ? "ขณะนี้เปิด" : "ขณะนี้ปิด"}
          </p>
          {hoursText && (
            <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#5f6368" }}>
              เวลาเปิด {hoursText} น.
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="ปิด"
          style={{
            background: "#f1f3f4",
            border: "none",
            borderRadius: "50%",
            width: "32px",
            height: "32px",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            cursor: "pointer",
            flexShrink: 0,
          }}
        >
          <X size={18} color="#5f6368" />
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: "10px",
          padding: "0 18px 16px",
          overflowX: "auto",
        }}
      >
        <ActionButton
          icon={<Navigation size={18} />}
          label="นำทาง"
          onClick={onNavigate}
          highlight
        />
        <ActionButton icon={<Route size={18} />} label="เส้นทาง" onClick={onNavigate} />
        {!isGate && (
          <Link href={registerHref} style={{ textDecoration: "none", flexShrink: 0 }}>
            <ActionButton icon={<CalendarDays size={18} />} label="ลงกิจกรรม" asSpan highlight />
          </Link>
        )}
      </div>

      {activities.length > 0 && (
        <div style={{ padding: "0 18px 16px" }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: "10px",
            }}
          >
            <p style={{ margin: 0, fontSize: "14px", fontWeight: 600, color: "#202124" }}>
              กิจกรรมแนะนำ ({activities.length})
            </p>
            <Link href="/activities" style={{ fontSize: "13px", color: "#1a73e8", textDecoration: "none" }}>
              ดูทั้งหมด
            </Link>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {activities.map((activity) => (
              <div
                key={activity.id}
                style={{
                  padding: "12px 14px",
                  backgroundColor: "#f8f9fa",
                  borderRadius: "12px",
                  border: "1px solid #e8eaed",
                }}
              >
                <p style={{ margin: 0, fontSize: "15px", fontWeight: 600, color: "#202124" }}>
                  {activity.title}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#5f6368" }}>
                  {formatActivitySchedule(activity.startAt, activity.endAt)}
                </p>
                <p style={{ margin: "4px 0 0", fontSize: "13px", color: "#70757a" }}>
                  {formatLocationLine({
                    location_name: null,
                    room_code: activity.roomCode,
                    room_text: activity.roomText,
                    faculty: activity.faculty,
                    requester_name: activity.requesterName,
                  })}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {images.length > 0 && (
        <div
          style={{
            display: "flex",
            gap: "10px",
            padding: "0 18px 16px",
            overflowX: "auto",
          }}
        >
          {images.map((imageUrl, index) => (
            <img
              key={`${imageUrl}-${index}`}
              src={imageUrl}
              alt={location.name}
              style={{
                width: "140px",
                height: "100px",
                objectFit: "cover",
                borderRadius: "12px",
                flexShrink: 0,
              }}
            />
          ))}
        </div>
      )}

      <div style={{ padding: "0 18px 20px" }}>
        {location.address && (
          <p style={{ margin: "0 0 10px", fontSize: "14px", color: "#5f6368" }}>{location.address}</p>
        )}

        {location.description && (
          <p style={{ margin: "0 0 12px", fontSize: "14px", color: "#3c4043", lineHeight: 1.5 }}>
            {location.description}
          </p>
        )}

        {location.rooms.length > 0 && (
          <div>
            <p style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600, color: "#202124" }}>ห้อง</p>
            <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
              {location.rooms.map((room) => (
                <div
                  key={room.id}
                  style={{
                    padding: "10px 12px",
                    backgroundColor: "#f8f9fa",
                    borderRadius: "10px",
                    fontSize: "14px",
                    color: "#3c4043",
                  }}
                >
                  {room.code}
                  {room.name ? ` · ${room.name}` : ""}
                  {room.capacity ? ` · ${room.capacity} ที่นั่ง` : ""}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function ActionButton({ icon, label, onClick, highlight = false, asSpan = false }) {
  const style = {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    border: highlight ? "1px solid #1a73e8" : "1px solid #dadce0",
    borderRadius: "999px",
    backgroundColor: highlight ? "#e8f0fe" : "#ffffff",
    color: highlight ? "#1a73e8" : "#3c4043",
    fontSize: "14px",
    cursor: onClick || asSpan ? "pointer" : "default",
    whiteSpace: "nowrap",
    flexShrink: 0,
    fontWeight: highlight ? 600 : 400,
  };

  if (asSpan) {
    return (
      <span style={style}>
        {icon}
        {label}
      </span>
    );
  }

  return (
    <button type="button" onClick={onClick} style={style}>
      {icon}
      {label}
    </button>
  );
}
