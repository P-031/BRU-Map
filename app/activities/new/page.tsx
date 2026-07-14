// หน้าลงทะเบียนกิจกรรมแนะนำ — ยื่นคำขอรอ admin อนุมัติ
"use client";

import Image from "next/image";
import Link from "next/link";
import { FormEvent, Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useSession } from "next-auth/react";
import { faculties, formStyles } from "@/lib/profile-options";
import { getStaticMapUrl } from "@/lib/activity-format";

type LocationOption = {
  id: number;
  name: string;
  latitude: number;
  longitude: number;
};

type RoomOption = {
  id: number;
  code: string;
  name: string | null;
};

export default function NewActivityPage() {
  return (
    <Suspense
      fallback={
        <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <p>กำลังโหลด...</p>
        </main>
      }
    >
      <NewActivityForm />
    </Suspense>
  );
}

function NewActivityForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const presetLocationId = searchParams.get("locationId") ?? "";

  const [title, setTitle] = useState("");
  const [faculty, setFaculty] = useState(faculties[0]);
  const [locationId, setLocationId] = useState("");
  const [roomId, setRoomId] = useState("");
  const [roomText, setRoomText] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");

  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [rooms, setRooms] = useState<RoomOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/activities/new");
    }
  }, [status, router]);

  useEffect(() => {
    async function loadLocations() {
      const response = await fetch("/api/locations");
      if (!response.ok) return;
      const data = await response.json();
      setLocations(data.locations ?? []);
    }

    loadLocations();
  }, []);

  useEffect(() => {
    if (!presetLocationId || locations.length === 0) return;
    const exists = locations.some((item) => String(item.id) === presetLocationId);
    if (exists) setLocationId(presetLocationId);
  }, [presetLocationId, locations]);

  useEffect(() => {
    async function loadProfile() {
      const response = await fetch("/api/profile");
      if (!response.ok) return;
      const data = await response.json();
      if (data.faculty) setFaculty(data.faculty);
    }

    if (status === "authenticated") loadProfile();
  }, [status]);

  useEffect(() => {
    if (!locationId) {
      setRooms([]);
      setRoomId("");
      return;
    }

    async function loadRooms() {
      const response = await fetch(`/api/locations/${locationId}/rooms`);
      if (!response.ok) return;
      const data = await response.json();
      setRooms(data.rooms ?? []);
    }

    loadRooms();
  }, [locationId]);

  const selectedLocation = useMemo(
    () => locations.find((item) => String(item.id) === locationId) ?? null,
    [locations, locationId]
  );

  const previewMapUrl =
    selectedLocation != null
      ? getStaticMapUrl(selectedLocation.latitude, selectedLocation.longitude, 400, 220)
      : null;

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setLoading(true);

    const startAt = new Date(`${date}T${startTime}:00`);
    const endAt = new Date(`${date}T${endTime}:00`);

    const response = await fetch("/api/activity-requests", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        title,
        faculty,
        locationId: Number(locationId),
        roomId: roomId ? Number(roomId) : null,
        roomText,
        description,
        startAt: startAt.toISOString(),
        endAt: endAt.toISOString(),
      }),
    });

    const data = await response.json();
    setLoading(false);

    if (!response.ok) {
      setError(data.error ?? "เกิดข้อผิดพลาด กรุณาลองใหม่");
      return;
    }

    const successMsg = data.confirmationEmailSent
      ? "ส่งคำขอเรียบร้อยแล้ว ระบบส่งอีเมลยืนยันให้คุณแล้ว"
      : data.emailNote
        ? `ส่งคำขอเรียบร้อยแล้ว (${data.emailNote})`
        : "ส่งคำขอเรียบร้อยแล้ว รอ admin อนุมัติ";

    setSuccess(successMsg);
    setTimeout(() => router.push("/activities/my"), 1800);
  }

  if (status === "loading") {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>กำลังโหลด...</p>
      </main>
    );
  }

  return (
    <main
      style={{
        minHeight: "100vh",
        backgroundColor: "#ffffff",
        padding: "24px 16px 40px",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div style={{ width: "100%", maxWidth: "400px", margin: "0 auto" }}>
        <Link
          href={presetLocationId ? "/" : "/activities"}
          style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none", fontWeight: 500 }}
        >
          {presetLocationId ? "← กลับแผนที่" : "← กลับหน้ากิจกรรม"}
        </Link>

        <div style={{ display: "flex", alignItems: "center", gap: "12px", margin: "20px 0" }}>
          <Image src="/bru-logo.png" alt="โลโก้ BRU" width={56} height={56} style={{ objectFit: "contain" }} />
          <h1 style={{ margin: 0, fontSize: "20px", fontWeight: 700, lineHeight: 1.35, color: "#202124" }}>
            ลงทะเบียน
            <br />
            กิจกรรมแนะนำ
          </h1>
        </div>

        <div
          style={{
            border: "1px solid #e8e8e8",
            borderRadius: "16px",
            padding: "20px",
            boxShadow: "0 2px 12px rgba(0,0,0,0.04)",
          }}
        >
          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "16px" }}>
            <label style={formStyles.label}>
              <span style={formStyles.labelText}>ชื่อกิจกรรม *</span>
              <input
                type="text"
                placeholder="เช่น รับน้อง 68 / สอบ ก.พ.อ."
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                required
                style={formStyles.input}
              />
            </label>

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>คณะ</span>
              <select value={faculty} onChange={(e) => setFaculty(e.target.value)} style={formStyles.input}>
                {faculties.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </label>

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>อาคาร / สถานที่ *</span>
              <select
                value={locationId}
                onChange={(e) => setLocationId(e.target.value)}
                required
                style={formStyles.input}
              >
                <option value="">-- เลือกอาคาร --</option>
                {locations.map((item) => (
                  <option key={item.id} value={item.id}>
                    {item.name}
                  </option>
                ))}
              </select>
            </label>

            {rooms.length > 0 && (
              <label style={formStyles.label}>
                <span style={formStyles.labelText}>ห้อง (จากระบบ)</span>
                <select value={roomId} onChange={(e) => setRoomId(e.target.value)} style={formStyles.input}>
                  <option value="">-- ไม่ระบุ / พิมพ์เองด้านล่าง --</option>
                  {rooms.map((room) => (
                    <option key={room.id} value={room.id}>
                      {room.code}
                      {room.name ? ` · ${room.name}` : ""}
                    </option>
                  ))}
                </select>
              </label>
            )}

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>เลขห้อง หรือ ชื่อ</span>
              <input
                type="text"
                placeholder="เช่น ห้องสอบ 2 / โดม"
                value={roomText}
                onChange={(e) => setRoomText(e.target.value)}
                style={formStyles.input}
              />
            </label>

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>วันที่จัดกิจกรรม *</span>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                style={formStyles.input}
              />
            </label>

            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
              <label style={formStyles.label}>
                <span style={formStyles.labelText}>เริ่ม *</span>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  required
                  style={formStyles.input}
                />
              </label>
              <label style={formStyles.label}>
                <span style={formStyles.labelText}>สิ้นสุด *</span>
                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  required
                  style={formStyles.input}
                />
              </label>
            </div>

            <label style={formStyles.label}>
              <span style={formStyles.labelText}>รายละเอียดกิจกรรม</span>
              <textarea
                placeholder="อธิบายกิจกรรมเพิ่มเติม..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                style={{
                  ...formStyles.input,
                  resize: "vertical",
                  minHeight: "96px",
                  fontFamily: "inherit",
                }}
              />
            </label>

            {previewMapUrl && (
              <div>
                <p style={{ margin: "0 0 8px", fontSize: "14px", color: "#000000" }}>ตำแหน่งบนแผนที่</p>
                <img
                  src={previewMapUrl}
                  alt="ตำแหน่งที่เลือก"
                  style={{ width: "100%", borderRadius: "12px", border: "1px solid #e0e0e0" }}
                />
              </div>
            )}

            <p style={{ margin: 0, fontSize: "13px", color: "#70757a", lineHeight: 1.5 }}>
              หลังส่งคำขอ admin จะตรวจสอบและแจ้งผลทางอีเมลที่ลงทะเบียนไว้
            </p>

            {error && (
              <p style={{ margin: 0, fontSize: "14px", color: "#d93025", textAlign: "center" }}>{error}</p>
            )}
            {success && (
              <p style={{ margin: 0, fontSize: "14px", color: "#188038", textAlign: "center" }}>{success}</p>
            )}

            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "14px",
                border: "none",
                borderRadius: "12px",
                backgroundColor: loading ? "#666666" : "#2d2d2d",
                color: "#ffffff",
                fontSize: "16px",
                fontWeight: 600,
                cursor: loading ? "not-allowed" : "pointer",
              }}
            >
              {loading ? "กำลังส่งคำขอ..." : "ลงทะเบียน"}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
