// ข้อมูลกิจกรรมสำหรับฝั่ง client
export type ActivityItem = {
  id: number;
  title: string;
  description: string | null;
  faculty: string | null;
  requesterType: string;
  locationId: number | null;
  roomId: number | null;
  roomText: string | null;
  startAt: string;
  endAt: string;
  status: "pending" | "approved" | "rejected";
  adminNote: string | null;
  requesterName: string | null;
  requesterEmail: string;
  locationName: string | null;
  roomCode: string | null;
  latitude: number | null;
  longitude: number | null;
  createdAt: string;
};
