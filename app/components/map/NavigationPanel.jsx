// แผงนำทางในแอป — แสดงระยะทาง ระยะเวลา และขั้นตอนการเดิน
"use client";

import { Navigation, X } from "lucide-react";

export default function NavigationPanel({
  destinationName,
  routeInfo,
  loading,
  error,
  onStop,
}) {
  if (!destinationName && !loading && !error) return null;

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 40,
        backgroundColor: "#ffffff",
        borderRadius: "20px 20px 0 0",
        boxShadow: "0 -4px 20px rgba(0,0,0,0.15)",
        maxHeight: "50vh",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div
        style={{
          display: "flex",
          alignItems: "flex-start",
          justifyContent: "space-between",
          padding: "18px 18px 12px",
          gap: "12px",
          flexShrink: 0,
        }}
      >
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: "8px", marginBottom: "4px" }}>
            <Navigation size={18} color="#1a73e8" />
            <span style={{ fontSize: "13px", color: "#1a73e8", fontWeight: 600 }}>กำลังนำทาง</span>
          </div>
          <h2
            style={{
              margin: 0,
              fontSize: "18px",
              fontWeight: 600,
              color: "#202124",
              lineHeight: 1.4,
            }}
          >
            {destinationName}
          </h2>
          {routeInfo && (
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#5f6368" }}>
              {routeInfo.duration} · {routeInfo.distance} · เดิน
            </p>
          )}
          {loading && (
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#70757a" }}>
              กำลังคำนวณเส้นทาง...
            </p>
          )}
          {error && (
            <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#d93025" }}>{error}</p>
          )}
        </div>

        <button
          type="button"
          onClick={onStop}
          aria-label="หยุดนำทาง"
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

      {routeInfo?.steps?.length > 0 && (
        <div style={{ overflowY: "auto", padding: "0 18px 20px" }}>
          <p style={{ margin: "0 0 8px", fontSize: "14px", fontWeight: 600, color: "#202124" }}>
            ขั้นตอนการเดิน
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
            {routeInfo.steps.map((step, index) => (
              <div
                key={index}
                style={{
                  display: "flex",
                  gap: "12px",
                  padding: "10px 12px",
                  backgroundColor: index === 0 ? "#e8f0fe" : "#f8f9fa",
                  borderRadius: "10px",
                  fontSize: "14px",
                  color: "#3c4043",
                  lineHeight: 1.4,
                }}
              >
                <span
                  style={{
                    flexShrink: 0,
                    width: "22px",
                    height: "22px",
                    borderRadius: "50%",
                    backgroundColor: index === 0 ? "#1a73e8" : "#dadce0",
                    color: index === 0 ? "#ffffff" : "#5f6368",
                    fontSize: "12px",
                    fontWeight: 600,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  {index + 1}
                </span>
                <div>
                  <div>{step.instruction}</div>
                  {step.distance && (
                    <div style={{ fontSize: "12px", color: "#70757a", marginTop: "2px" }}>
                      {step.distance}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ padding: "0 18px 18px", flexShrink: 0 }}>
        <button
          type="button"
          onClick={onStop}
          style={{
            width: "100%",
            padding: "14px",
            border: "1px solid #dadce0",
            borderRadius: "10px",
            backgroundColor: "#ffffff",
            color: "#3c4043",
            fontSize: "15px",
            fontWeight: 500,
            cursor: "pointer",
          }}
        >
          หยุดนำทาง
        </button>
      </div>
    </div>
  );
}
