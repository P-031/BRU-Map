// ตรวจสอบว่า user ปัจจุบันเป็น admin
import { auth } from "@/auth";
import { isAdminRole } from "@/lib/roles";
import { findUserById, type User } from "@/lib/users";

export async function requireAdmin(): Promise<User | null> {
  const session = await auth();
  if (!session?.user?.id) return null;

  const user = await findUserById(Number(session.user.id));
  if (!user || !isAdminRole(user.role)) return null;

  return user;
}
