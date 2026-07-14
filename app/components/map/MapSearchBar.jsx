// ช่องค้นหาสถานที่ + dropdown ผลลัพธ์ + ไอคอน user
"use client";

import Link from "next/link";
import { CalendarDays, GraduationCap, Search, X } from "lucide-react";
import UserProfileLink from "@/app/components/UserProfileLink";

export default function MapSearchBar({
  query,
  results,
  isOpen,
  loading,
  onQueryChange,
  onSelect,
  onClear,
  onFocus,
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: "20px",
        left: "50%",
        transform: "translateX(-50%)",
        zIndex: 20,
        width: "90%",
        maxWidth: "450px",
      }}
    >
      {/* กล่อง input ค้นหา */}
      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: isOpen && results.length > 0 ? "24px 24px 0 0" : "30px",
          padding: "8px 16px",
          display: "flex",
          alignItems: "center",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
        }}
      >
        <Search size={20} style={{ color: "#70757a", marginRight: "10px", flexShrink: 0 }} />

        <input
          type="text"
          placeholder="ค้นหาที่นี่"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          onFocus={onFocus}
          style={{
            flex: 1,
            border: "none",
            outline: "none",
            fontSize: "16px",
            color: "#333",
            backgroundColor: "transparent",
            minWidth: 0,
          }}
        />

        {/* ปุ่มล้างคำค้นหา */}
        {query && (
          <button
            type="button"
            onClick={onClear}
            aria-label="ล้างคำค้นหา"
            style={{
              background: "none",
              border: "none",
              padding: "4px",
              cursor: "pointer",
              color: "#70757a",
              display: "flex",
              marginRight: "8px",
            }}
          >
            <X size={18} />
          </button>
        )}

        <div style={{ width: "1px", height: "20px", backgroundColor: "#e0e0e0", margin: "0 4px 0 0" }} />

        <Link
          href="/schedule"
          aria-label="ตารางเรียน"
          style={{
            display: "flex",
            padding: "2px",
            marginRight: "8px",
            color: "#5f6368",
            textDecoration: "none",
          }}
        >
          <GraduationCap size={20} />
        </Link>

        <Link
          href="/activities"
          aria-label="กิจกรรมแนะนำ"
          style={{
            display: "flex",
            padding: "2px",
            marginRight: "8px",
            color: "#5f6368",
            textDecoration: "none",
          }}
        >
          <CalendarDays size={20} />
        </Link>

        <UserProfileLink />
      </div>

      {/* รายการผลค้นหา */}
      {isOpen && query.trim() && (
        <div
          style={{
            backgroundColor: "#ffffff",
            borderRadius: "0 0 24px 24px",
            boxShadow: "0 8px 16px rgba(0,0,0,0.12)",
            overflow: "hidden",
            maxHeight: "280px",
            overflowY: "auto",
          }}
        >
          {loading && (
            <p style={{ margin: 0, padding: "14px 16px", fontSize: "14px", color: "#70757a" }}>
              กำลังค้นหา...
            </p>
          )}

          {!loading && results.length === 0 && (
            <p style={{ margin: 0, padding: "14px 16px", fontSize: "14px", color: "#70757a" }}>
              ไม่พบสถานที่
            </p>
          )}

          {!loading &&
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelect(item)}
                style={{
                  width: "100%",
                  textAlign: "left",
                  border: "none",
                  borderTop: "1px solid #f0f0f0",
                  backgroundColor: "#ffffff",
                  padding: "12px 16px",
                  cursor: "pointer",
                }}
              >
                <div style={{ fontSize: "15px", color: "#202124", fontWeight: 500 }}>{item.name}</div>
                {item.address && (
                  <div style={{ fontSize: "13px", color: "#70757a", marginTop: "2px" }}>{item.address}</div>
                )}
              </button>
            ))}
        </div>
      )}
    </div>
  );
}
