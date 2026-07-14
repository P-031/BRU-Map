// จัดรูปแบบวันเวลากิจกรรมเป็นภาษาไทย
const thaiMonths = [
  "มกราคม",
  "กุมภาพันธ์",
  "มีนาคม",
  "เมษายน",
  "พฤษภาคม",
  "มิถุนายน",
  "กรกฎาคม",
  "สิงหาคม",
  "กันยายน",
  "ตุลาคม",
  "พฤศจิกายน",
  "ธันวาคม",
];

function toDate(value: string | Date): Date {
  return value instanceof Date ? value : new Date(value);
}

export function formatThaiTime(value: string | Date): string {
  const date = toDate(value);
  const hours = date.getHours();
  const minutes = date.getMinutes().toString().padStart(2, "0");
  return `${hours}.${minutes}`;
}

export function formatThaiDate(value: string | Date): string {
  const date = toDate(value);
  const day = date.getDate();
  const month = thaiMonths[date.getMonth()];
  const year = date.getFullYear() + 543;
  return `${day} ${month} ${year}`;
}

export function formatActivitySchedule(startAt: string | Date, endAt: string | Date): string {
  return `${formatThaiTime(startAt)} - ${formatThaiTime(endAt)} น. วันที่ ${formatThaiDate(startAt)}`;
}

export function formatLocationLine(input: {
  location_name: string | null;
  room_code: string | null;
  room_text: string | null;
  faculty: string | null;
  requester_name: string | null;
}): string {
  const parts: string[] = [];

  if (input.requester_name) parts.push(input.requester_name);
  if (input.faculty) parts.push(input.faculty);
  if (input.location_name) parts.push(input.location_name);
  if (input.room_code) parts.push(input.room_code);
  else if (input.room_text) parts.push(input.room_text);

  return parts.join(" · ") || "ไม่ระบุสถานที่";
}

export const statusLabels: Record<string, string> = {
  pending: "รออนุมัติ",
  approved: "อนุมัติแล้ว",
  rejected: "ไม่อนุมัติ",
};

export const statusColors: Record<string, string> = {
  pending: "#f9ab00",
  approved: "#188038",
  rejected: "#d93025",
};

export function getStaticMapUrl(latitude: number, longitude: number, width = 320, height = 200): string {
  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) return "";

  const params = new URLSearchParams({
    center: `${latitude},${longitude}`,
    zoom: "17",
    size: `${width}x${height}`,
    scale: "2",
    maptype: "roadmap",
    markers: `color:red|${latitude},${longitude}`,
    key,
  });

  return `https://maps.googleapis.com/maps/api/staticmap?${params.toString()}`;
}
