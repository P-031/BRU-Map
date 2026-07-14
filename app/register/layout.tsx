// layout ของหน้า register — ตั้ง title แท็บเบราว์เซอร์
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ลงทะเบียน | BRU MAP",
};

export default function RegisterLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
