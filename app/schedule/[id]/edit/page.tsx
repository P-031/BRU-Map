// หน้าแก้ไขรายวิชาเดียว — PUT /api/schedule/[id]
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ActivitiesHeader from "@/app/components/activities/ActivitiesHeader";
import { formStyles } from "@/lib/profile-options";
import { THAI_DAY_NAMES } from "@/lib/schedule-types";

type LocationOption = { id: number; name: string };

export default function ScheduleEditEntryPage() {
  const router = useRouter();
  const params = useParams();
  const entryId = String(params.id ?? "");
  const { status } = useSession();

  const [courseCode, setCourseCode] = useState("");
  const [courseName, setCourseName] = useState("");
  const [dayOfWeek, setDayOfWeek] = useState(1);
  const [startTime, setStartTime] = useState("08:00");
  const [endTime, setEndTime] = useState("10:00");
  const [roomText, setRoomText] = useState("");
  const [locationId, setLocationId] = useState("");
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace(`/login?callbackUrl=/schedule/${entryId}/edit`);
    }
  }, [status, router, entryId]);

  useEffect(() => {
    if (status !== "authenticated" || !entryId) return;

    async function load() {
      const [entryRes, locationsRes] = await Promise.all([
        fetch(`/api/schedule/${entryId}`),
        fetch("/api/locations"),
      ]);

      if (entryRes.status === 401) {
        router.replace(`/login?callbackUrl=/schedule/${entryId}/edit`);
        return;
      }

      if (entryRes.status === 404) {
        setError("ไม่พบรายวิชานี้");
        setLoading(false);
        return;
      }

      if (entryRes.ok) {
        const data = await entryRes.json();
        const entry = data.entry;
        setCourseCode(entry.courseCode ?? "");
        setCourseName(entry.courseName ?? "");
        setDayOfWeek(entry.dayOfWeek ?? 1);
        setStartTime(entry.startTime ?? "08:00");
        setEndTime(entry.endTime ?? "10:00");
        setRoomText(entry.roomText ?? "");
        setLocationId(entry.locationId ? String(entry.locationId) : "");
      }

      if (locationsRes.ok) {
        const data = await locationsRes.json();
        setLocations(data.locations ?? []);
      }

      setLoading(false);
    }

    load();
  }, [status, router, entryId]);

  async function handleSave() {
    setSaving(true);
    setError("");

    try {
      const response = await fetch(`/api/schedule/${entryId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: courseCode.trim() || null,
          courseName: courseName.trim(),
          dayOfWeek,
          startTime,
          endTime,
          roomText: roomText.trim() || null,
          locationId: locationId ? Number(locationId) : null,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "บันทึกไม่สำเร็จ");
        return;
      }

      router.push("/schedule");
    } catch {
      setError("บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!confirm("ลบรายวิชานี้ออกจากตารางเรียน?")) return;

    setDeleting(true);
    setError("");

    try {
      const response = await fetch(`/api/schedule/${entryId}`, { method: "DELETE" });
      if (!response.ok) {
        const data = await response.json();
        setError(data.error ?? "ลบไม่สำเร็จ");
        return;
      }
      router.push("/schedule");
    } catch {
      setError("ลบไม่สำเร็จ");
    } finally {
      setDeleting(false);
    }
  }

  if (status === "loading" || loading) {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>กำลังโหลด...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#f8f9fa", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <ActivitiesHeader title="แก้ไขรายวิชา" subtitle="ปรับข้อมูลวิชาและสถานที่เรียน" />

      <div style={{ padding: "0 20px 32px" }}>
        <Link href="/schedule" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
          ← ตารางเรียนของฉัน
        </Link>

        <div
          style={{
            marginTop: "16px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "20px",
            border: "1px solid #e8eaed",
            display: "grid",
            gap: "12px",
          }}
        >
          <label style={formStyles.label}>
            <span style={formStyles.labelText}>ชื่อวิชา</span>
            <input style={formStyles.input} value={courseName} onChange={(e) => setCourseName(e.target.value)} />
          </label>

          <label style={formStyles.label}>
            <span style={formStyles.labelText}>รหัสวิชา</span>
            <input style={formStyles.input} value={courseCode} onChange={(e) => setCourseCode(e.target.value)} />
          </label>

          <label style={formStyles.label}>
            <span style={formStyles.labelText}>วัน</span>
            <select
              style={formStyles.input}
              value={dayOfWeek}
              onChange={(e) => setDayOfWeek(Number(e.target.value))}
            >
              {THAI_DAY_NAMES.map((label, index) => (
                <option key={label} value={index}>
                  {label}
                </option>
              ))}
            </select>
          </label>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
            <label style={formStyles.label}>
              <span style={formStyles.labelText}>เริ่ม</span>
              <input
                type="time"
                style={formStyles.input}
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
              />
            </label>
            <label style={formStyles.label}>
              <span style={formStyles.labelText}>สิ้นสุด</span>
              <input
                type="time"
                style={formStyles.input}
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
              />
            </label>
          </div>

          <label style={formStyles.label}>
            <span style={formStyles.labelText}>ห้อง / อาคาร</span>
            <input style={formStyles.input} value={roomText} onChange={(e) => setRoomText(e.target.value)} />
          </label>

          <label style={formStyles.label}>
            <span style={formStyles.labelText}>อาคารบนแผนที่</span>
            <select style={formStyles.input} value={locationId} onChange={(e) => setLocationId(e.target.value)}>
              <option value="">— เลือกอาคาร —</option>
              {locations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        {error && <p style={{ marginTop: "16px", color: "#d93025", fontSize: "14px" }}>{error}</p>}

        <button
          type="button"
          disabled={saving || !courseName.trim()}
          onClick={handleSave}
          style={{
            marginTop: "20px",
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            border: "none",
            backgroundColor: saving ? "#9aa0a6" : "#2d2d2d",
            color: "#ffffff",
            fontSize: "16px",
            fontWeight: 600,
            cursor: saving ? "not-allowed" : "pointer",
          }}
        >
          {saving ? "กำลังบันทึก..." : "บันทึก"}
        </button>

        <button
          type="button"
          disabled={deleting}
          onClick={handleDelete}
          style={{
            marginTop: "10px",
            width: "100%",
            padding: "14px",
            borderRadius: "12px",
            border: "1px solid #f5c2c0",
            backgroundColor: "#ffffff",
            color: "#d93025",
            fontSize: "15px",
            fontWeight: 500,
            cursor: deleting ? "not-allowed" : "pointer",
          }}
        >
          {deleting ? "กำลังลบ..." : "ลบรายวิชานี้"}
        </button>
      </div>
    </main>
  );
}
