// ตั้งค่า NextAuth — login ด้วย Google และ email/password
import NextAuth from "next-auth";
import Google from "next-auth/providers/google";
import Credentials from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { findUserByEmail, upsertGoogleUser, isProfileIncomplete } from "@/lib/users";
import type { UserRole } from "@/lib/roles";

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Google,
    // login ด้วยอีเมล + รหัสผ่านจาก database
    Credentials({
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        const email = String(credentials?.email ?? "").trim().toLowerCase();
        const password = String(credentials?.password ?? "");

        if (!email || !password) return null;

        const user = await findUserByEmail(email);
        if (!user?.password_hash) return null;

        const isValid = await bcrypt.compare(password, user.password_hash);
        if (!isValid) return null;

        return {
          id: String(user.id),
          email: user.email,
          name: user.full_name ?? user.email,
        };
      },
    }),
  ],
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
  },
  callbacks: {
    // หลัง login Google สำเร็จ → บันทึก/อัปเดต user ใน DB
    async signIn({ user, account }) {
      if (account?.provider === "google" && user.email) {
        await upsertGoogleUser({
          googleId: account.providerAccountId,
          email: user.email,
          fullName: user.name ?? user.email,
        });
      }
      return true;
    },
    // เก็บ id และสถานะ profile ใน token
    async jwt({ token, user }) {
      if (user?.id) {
        token.id = user.id;
      }

      if (token.email) {
        const dbUser = await findUserByEmail(token.email);
        if (dbUser) {
          token.id = String(dbUser.id);
          token.profileComplete = !isProfileIncomplete(dbUser);
          token.role = dbUser.role;
        }
      }

      return token;
    },
    // ส่งข้อมูลจาก token ไปให้ session ฝั่ง client
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.profileComplete = Boolean(token.profileComplete);
        session.user.role = token.role as UserRole;
      }
      return session;
    },
    // หลัง login สำเร็จ redirect ไปหน้าที่ต้องการ
    redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith("/")) return `${baseUrl}${url}`;
      return baseUrl;
    },
  },
});
