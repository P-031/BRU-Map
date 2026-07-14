// หน้าแก้ไขตารางเรียนทั้งหมด — บันทึกด้วย replaceAll
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import ActivitiesHeader from "@/app/components/activities/ActivitiesHeader";
import { formStyles } from "@/lib/profile-options";
import { THAI_DAY_NAMES } from "@/lib/schedule-types";

type LocationOption = { id: number; name: string };

type DraftEntry = {
  courseCode: string;
  courseName: string;
  dayOfWeek: number;
  startTime: string;
  endTime: string;
  roomText: string;
  locationId: string;
};

export default function ScheduleEditAllPage() {
  const router = useRouter();
  const { status } = useSession();
  const [drafts, setDrafts] = useState<DraftEntry[]>([]);
  const [locations, setLocations] = useState<LocationOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/schedule/edit");
    }
  }, [status, router]);

  useEffect(() => {
    if (status !== "authenticated") return;

    async function load() {
      const [scheduleRes, locationsRes] = await Promise.all([
        fetch("/api/schedule"),
        fetch("/api/locations"),
      ]);

      if (scheduleRes.status === 401) {
        router.replace("/login?callbackUrl=/schedule/edit");
        return;
      }

      if (scheduleRes.ok) {
        const data = await scheduleRes.json();
        setDrafts(
          (data.entries ?? []).map(
            (entry: {
              courseCode: string | null;
              courseName: string;
              dayOfWeek: number;
              startTime: string;
              endTime: string;
              roomText: string | null;
              locationId: number | null;
            }) => ({
              courseCode: entry.courseCode ?? "",
              courseName: entry.courseName,
              dayOfWeek: entry.dayOfWeek,
              startTime: entry.startTime,
              endTime: entry.endTime,
              roomText: entry.roomText ?? "",
              locationId: entry.locationId ? String(entry.locationId) : "",
            })
          )
        );
      }

      if (locationsRes.ok) {
        const data = await locationsRes.json();
        setLocations(data.locations ?? []);
      }

      setLoading(false);
    }

    load();
  }, [status, router]);

  function updateDraft(index: number, patch: Partial<DraftEntry>) {
    setDrafts((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function removeDraftRow(index: number) {
    setDrafts((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSave() {
    setSaving(true);
    setError("");
    setSuccess("");

    try {
      const response = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          replaceAll: true,
          entries: drafts.map((draft) => ({
            courseCode: draft.courseCode.trim() || null,
            courseName: draft.courseName.trim(),
            dayOfWeek: draft.dayOfWeek,
            startTime: draft.startTime,
            endTime: draft.endTime,
            roomText: draft.roomText.trim() || null,
            locationId: draft.locationId ? Number(draft.locationId) : null,
          })),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "บันทึกไม่สำเร็จ");
        return;
      }

      setSuccess(`บันทึก ${data.count ?? drafts.length} รายวิชาแล้ว`);
      setTimeout(() => router.push("/schedule"), 800);
    } catch {
      setError("บันทึกไม่สำเร็จ");
    } finally {
      setSaving(false);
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
      <ActivitiesHeader title="แก้ไขตารางเรียน" subtitle="ปรับรายวิชา วัน เวลา และอาคารเรียน" />

      <div style={{ padding: "0 20px 32px" }}>
        <Link href="/schedule" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
          ← ตารางเรียนของฉัน
        </Link>

        {drafts.length === 0 ? (
          <div
            style={{
              marginTop: "20px",
              textAlign: "center",
              padding: "40px 20px",
              backgroundColor: "#ffffff",
              borderRadius: "16px",
              border: "1px dashed #dadce0",
            }}
          >
            <p style={{ margin: "0 0 12px", color: "#3c4043" }}>ยังไม่มีรายวิชาให้แก้ไข</p>
            <Link href="/schedule/upload" style={{ color: "#1a73e8", fontSize: "14px" }}>
              นำเข้าตารางเรียน →
            </Link>
          </div>
        ) : (
          <div style={{ marginTop: "16px", display: "flex", flexDirection: "column", gap: "12px" }}>
            {drafts.map((draft, index) => (
              <div
                key={index}
                style={{
                  backgroundColor: "#ffffff",
                  borderRadius: "16px",
                  padding: "16px",
                  border: "1px solid #e8eaed",
                }}
              >
                <div style={{ display: "grid", gap: "12px" }}>
                  <label style={formStyles.label}>
                    <span style={formStyles.labelText}>ชื่อวิชา</span>
                    <input
                      style={formStyles.input}
                      value={draft.courseName}
                      onChange={(e) => updateDraft(index, { courseName: e.target.value })}
                    />
                  </label>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <label style={formStyles.label}>
                      <span style={formStyles.labelText}>รหัสวิชา</span>
                      <input
                        style={formStyles.input}
                        value={draft.courseCode}
                        onChange={(e) => updateDraft(index, { courseCode: e.target.value })}
                      />
                    </label>
                    <label style={formStyles.label}>
                      <span style={formStyles.labelText}>วัน</span>
                      <select
                        style={formStyles.input}
                        value={draft.dayOfWeek}
                        onChange={(e) => updateDraft(index, { dayOfWeek: Number(e.target.value) })}
                      >
                        {THAI_DAY_NAMES.map((label, dayIndex) => (
                          <option key={label} value={dayIndex}>
                            {label}
                          </option>
                        ))}
                      </select>
                    </label>
                  </div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px" }}>
                    <label style={formStyles.label}>
                      <span style={formStyles.labelText}>เริ่ม</span>
                      <input
                        type="time"
                        style={formStyles.input}
                        value={draft.startTime}
                        onChange={(e) => updateDraft(index, { startTime: e.target.value })}
                      />
                    </label>
                    <label style={formStyles.label}>
                      <span style={formStyles.labelText}>สิ้นสุด</span>
                      <input
                        type="time"
                        style={formStyles.input}
                        value={draft.endTime}
                        onChange={(e) => updateDraft(index, { endTime: e.target.value })}
                      />
                    </label>
                  </div>

                  <label style={formStyles.label}>
                    <span style={formStyles.labelText}>ห้อง / อาคาร</span>
                    <input
                      style={formStyles.input}
                      value={draft.roomText}
                      onChange={(e) => updateDraft(index, { roomText: e.target.value })}
                    />
                  </label>

                  <label style={formStyles.label}>
                    <span style={formStyles.labelText}>อาคารบนแผนที่</span>
                    <select
                      style={formStyles.input}
                      value={draft.locationId}
                      onChange={(e) => updateDraft(index, { locationId: e.target.value })}
                    >
                      <option value="">— เลือกอาคาร —</option>
                      {locations.map((location) => (
                        <option key={location.id} value={location.id}>
                          {location.name}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => removeDraftRow(index)}
                  style={{
                    marginTop: "12px",
                    border: "none",
                    background: "none",
                    color: "#d93025",
                    fontSize: "13px",
                    cursor: "pointer",
                  }}
                >
                  ลบรายการนี้
                </button>
              </div>
            ))}
          </div>
        )}

        {error && <p style={{ marginTop: "16px", color: "#d93025", fontSize: "14px" }}>{error}</p>}
        {success && <p style={{ marginTop: "16px", color: "#188038", fontSize: "14px" }}>{success}</p>}

        {drafts.length > 0 && (
          <button
            type="button"
            disabled={saving}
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
            {saving ? "กำลังบันทึก..." : "บันทึกการแก้ไข"}
          </button>
        )}
      </div>
    </main>
  );
}
