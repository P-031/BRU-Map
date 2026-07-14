// คำนวณสถานะเปิด/ปิดจากเวลา (ใช้กับประตูที่มี open_time / close_time)
export type LocationHours = {
  is_open: boolean;
  open_time: string | null;
  close_time: string | null;
};

// แปลง "HH:MM:SS" → นาทีตั้งแต่เที่ยงคืน
function timeToMinutes(time: string): number {
  const [hours, minutes] = time.split(":").map(Number);
  return hours * 60 + minutes;
}

// เวลาปัจจุบัน (Asia/Bangkok)
function getBangkokMinutes(now = new Date()): number {
  const bangkok = new Date(now.toLocaleString("en-US", { timeZone: "Asia/Bangkok" }));
  return bangkok.getHours() * 60 + bangkok.getMinutes();
}

// ตรวจว่าตอนนี้อยู่ในช่วงเปิดหรือไม่
export function isOpenNow(location: LocationHours, now = new Date()): boolean {
  if (location.open_time && location.close_time) {
    const current = getBangkokMinutes(now);
    const open = timeToMinutes(location.open_time);
    const close = timeToMinutes(location.close_time);

    // ปิดหลังเที่ยงคืน เช่น 06:00 - 22:00
    if (close > open) {
      return current >= open && current < close;
    }

    // ข้ามคืน เช่น 22:00 - 06:00
    return current >= open || current < close;
  }

  return location.is_open;
}

// แสดงเวลาเปิด-ปิด เช่น "06:00 - 20:00"
export function formatOpenHours(openTime: string | null, closeTime: string | null): string | null {
  if (!openTime || !closeTime) return null;

  const format = (time: string) => time.slice(0, 5);
  return `${format(openTime)} - ${format(closeTime)}`;
}
