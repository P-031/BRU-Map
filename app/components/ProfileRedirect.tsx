// บังคับ redirect ไป /profile ถ้า login แล้วแต่ข้อมูลยังไม่ครบ
"use client";

import { useSession } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect } from "react";

// หน้าเหล่านี้ไม่ต้อง redirect
const skipPaths = ["/login", "/register", "/profile", "/activities", "/admin"];

export default function ProfileRedirect() {
  const { data: session, status } = useSession();
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    if (status !== "authenticated") return;
    if (skipPaths.some((path) => pathname.startsWith(path))) return;
    if (session?.user?.profileComplete === false) {
      router.replace("/profile?setup=1");
    }
  }, [status, session, pathname, router]);

  return null;
}
