// หัวข้อหน้ากิจกรรม — แบนเนอร์แผนที่ + ปุ่มกลับ
"use client";

import Link from "next/link";
import { ArrowLeft, User } from "lucide-react";

const campusLat = 14.990411;
const campusLng = 103.102273;

function getBannerUrl() {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) return null;
  const params = new URLSearchParams({
    center: `${campusLat},${campusLng}`,
    zoom: "15",
    size: "800x280",
    scale: "2",
    maptype: "roadmap",
    key,
  });
  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}

export default function ActivitiesHeader({
  title,
  subtitle,
}: {
  title: string;
  subtitle?: string;
}) {
  const bannerUrl = getBannerUrl();

  return (
    <header style={{ position: "relative" }}>
      <div
        style={{
          height: "180px",
          backgroundColor: "#dce8f7",
          backgroundImage: bannerUrl ? `url(${bannerUrl})` : undefined,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      />

      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          padding: "16px",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Link
          href="/"
          style={{
            display: "flex",
            alignItems: "center",
            gap: "6px",
            padding: "8px 14px",
            backgroundColor: "rgba(255,255,255,0.95)",
            borderRadius: "999px",
            textDecoration: "none",
            color: "#3c4043",
            fontSize: "14px",
            fontWeight: 500,
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
          }}
        >
          <ArrowLeft size={16} />
          แผนที่
        </Link>

        <Link
          href="/profile"
          aria-label="โปรไฟล์"
          style={{
            display: "flex",
            padding: "10px",
            backgroundColor: "rgba(255,255,255,0.95)",
            borderRadius: "50%",
            boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            color: "#5f6368",
          }}
        >
          <User size={18} />
        </Link>
      </div>

      <div
        style={{
          backgroundColor: "#ffffff",
          borderRadius: "24px 24px 0 0",
          marginTop: "-20px",
          position: "relative",
          padding: "24px 20px 16px",
        }}
      >
        <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700, color: "#202124" }}>{title}</h1>
        {subtitle && (
          <p style={{ margin: "6px 0 0", fontSize: "14px", color: "#70757a" }}>{subtitle}</p>
        )}
      </div>
    </header>
  );
}
