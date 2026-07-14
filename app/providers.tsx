// Provider ครอบทั้งแอป — session + redirect ถ้า profile ไม่ครบ
"use client";

import { SessionProvider } from "next-auth/react";
import ProfileRedirect from "./components/ProfileRedirect";

export default function Providers({ children }: { children: React.ReactNode }) {
  return (
    <SessionProvider>
      <ProfileRedirect />
      {children}
    </SessionProvider>
  );
}
