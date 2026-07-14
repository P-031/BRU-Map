// หน้านำเข้าตารางเรียน — อัปโหลด/ถ่ายรูป → AI อ่าน → ตรวจสอบ → บันทึก
"use client";

import { ChangeEvent, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { Camera, Upload } from "lucide-react";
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
  roomId: string | null;
};

function emptyDraft(): DraftEntry {
  return {
    courseCode: "",
    courseName: "",
    dayOfWeek: 1,
    startTime: "08:00",
    endTime: "10:00",
    roomText: "",
    locationId: "",
    roomId: null,
  };
}

export default function ScheduleUploadPage() {
  const router = useRouter();
  const { status } = useSession();
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [extracting, setExtracting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [drafts, setDrafts] = useState<DraftEntry[]>([]);
  const [locations, setLocations] = useState<LocationOption[]>([]);

  useEffect(() => {
    if (status === "unauthenticated") {
      router.replace("/login?callbackUrl=/schedule/upload");
    }
  }, [status, router]);

  useEffect(() => {
    async function loadLocations() {
      const response = await fetch("/api/locations");
      if (!response.ok) return;
      const data = await response.json();
      setLocations(data.locations ?? []);
    }
    if (status === "authenticated") loadLocations();
  }, [status]);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    setError("");
    setSuccess("");
    setPreviewUrl(URL.createObjectURL(file));
    setExtracting(true);

    try {
      const formData = new FormData();
      formData.append("image", file);

      const response = await fetch("/api/schedule/extract", {
        method: "POST",
        body: formData,
      });

      const data = await response.json();
      if (!response.ok) {
        setError(data.error ?? "อ่านตารางเรียนไม่สำเร็จ");
        setDrafts([]);
        return;
      }

      const rows = (data.entries ?? []) as Array<Record<string, unknown>>;
      if (rows.length === 0) {
        setError("ไม่พบรายวิชาในรูป — ลองถ่ายให้ชัดขึ้นหรือเพิ่มด้วยมือ");
        setDrafts([emptyDraft()]);
        return;
      }

      setDrafts(
        rows.map((row) => ({
          courseCode: String(row.courseCode ?? ""),
          courseName: String(row.courseName ?? ""),
          dayOfWeek: Number(row.dayOfWeek ?? 1),
          startTime: String(row.startTime ?? "08:00").slice(0, 5),
          endTime: String(row.endTime ?? "10:00").slice(0, 5),
          roomText: String(row.roomText ?? ""),
          locationId: row.locationId ? String(row.locationId) : "",
          roomId: row.roomId ? String(row.roomId) : null,
        }))
      );
    } catch {
      setError("เกิดข้อผิดพลาด กรุณาลองใหม่");
    } finally {
      setExtracting(false);
    }
  }

  function updateDraft(index: number, patch: Partial<DraftEntry>) {
    setDrafts((prev) => prev.map((item, i) => (i === index ? { ...item, ...patch } : item)));
  }

  function addDraftRow() {
    setDrafts((prev) => [...prev, emptyDraft()]);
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
            roomId: draft.roomId ? Number(draft.roomId) : null,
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

  if (status === "loading") {
    return (
      <main style={{ minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <p>กำลังโหลด...</p>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", backgroundColor: "#f8f9fa", fontFamily: "Arial, Helvetica, sans-serif" }}>
      <ActivitiesHeader
        title="นำเข้าตารางเรียน"
        subtitle="แคปหรืออัปโหลดรูปตารางเรียน — AI จะอ่านรายวิชาให้ แล้วตรวจสอบก่อนบันทึก"
      />

      <div style={{ padding: "0 20px 32px" }}>
        <Link href="/schedule" style={{ fontSize: "14px", color: "#1a73e8", textDecoration: "none" }}>
          ← ตารางเรียนของฉัน
        </Link>

        <section
          style={{
            marginTop: "16px",
            backgroundColor: "#ffffff",
            borderRadius: "16px",
            padding: "20px",
            border: "1px solid #e8eaed",
          }}
        >
          <h2 style={{ margin: "0 0 12px", fontSize: "16px", color: "#202124" }}>1. เลือกรูปตารางเรียน</h2>
          <p style={{ margin: "0 0 16px", fontSize: "14px", color: "#70757a" }}>
            รองรับ JPG/PNG — ถ่ายให้เห็นคอลัมน์ วัน เวลา ห้อง ชัดๆ
          </p>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 18px",
                borderRadius: "12px",
                backgroundColor: "#1a73e8",
                color: "#fff",
                fontSize: "14px",
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <Upload size={18} />
              อัปโหลดรูป
              <input type="file" accept="image/*" onChange={handleFileChange} style={{ display: "none" }} />
            </label>

            <label
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "8px",
                padding: "12px 18px",
                borderRadius: "12px",
                backgroundColor: "#ffffff",
                border: "1px solid #dadce0",
                color: "#3c4043",
                fontSize: "14px",
                fontWeight: 500,
                cursor: "pointer",
              }}
            >
              <Camera size={18} />
              ถ่ายรูป
              <input
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleFileChange}
                style={{ display: "none" }}
              />
            </label>
          </div>

          {extracting && <p style={{ margin: "14px 0 0", color: "#1a73e8" }}>กำลังให้ AI อ่านตารางเรียน...</p>}

          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt="ตัวอย่างตารางเรียน"
              style={{
                marginTop: "16px",
                width: "100%",
                maxHeight: "240px",
                objectFit: "contain",
                borderRadius: "12px",
                border: "1px solid #e8eaed",
                backgroundColor: "#f8f9fa",
              }}
            />
          )}
        </section>

        <section style={{ marginTop: "16px" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "12px" }}>
            <h2 style={{ margin: 0, fontSize: "16px", color: "#202124" }}>2. ตรวจสอบรายวิชา</h2>
            <button
              type="button"
              onClick={addDraftRow}
              style={{
                border: "1px solid #dadce0",
                backgroundColor: "#fff",
                borderRadius: "999px",
                padding: "8px 14px",
                fontSize: "13px",
                cursor: "pointer",
              }}
            >
              + เพิ่มวิชา
            </button>
          </div>

          {drafts.length === 0 ? (
            <p style={{ fontSize: "14px", color: "#70757a" }}>อัปโหลดรูปก่อน หรือกด &quot;+ เพิ่มวิชา&quot; เพื่อกรอกเอง</p>
          ) : (
            <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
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
                      <span style={formStyles.labelText}>ห้อง / อาคาร (จากตารางเรียน)</span>
                      <input
                        style={formStyles.input}
                        value={draft.roomText}
                        onChange={(e) => updateDraft(index, { roomText: e.target.value })}
                        placeholder="เช่น T17-201, อาคาร 17"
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
        </section>

        {error && (
          <p style={{ marginTop: "16px", color: "#d93025", fontSize: "14px" }}>{error}</p>
        )}
        {success && (
          <p style={{ marginTop: "16px", color: "#188038", fontSize: "14px" }}>{success}</p>
        )}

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
            {saving ? "กำลังบันทึก..." : "บันทึกตารางเรียน"}
          </button>
        )}

        <p style={{ marginTop: "16px", fontSize: "12px", color: "#9aa0a6" }}>
          ใช้ Google Gemini อ่านตารางเรียน — ตั้งค่า GEMINI_API_KEY ใน .env.local (ฟรี tier ได้ที่{" "}
          <a href="https://aistudio.google.com/apikey" target="_blank" rel="noreferrer">
            Google AI Studio
          </a>
          )
        </p>
      </div>
    </main>
  );
}
