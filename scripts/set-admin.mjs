// ตั้ง role admin ให้ user ตาม email — ใช้: node --env-file=.env.local scripts/set-admin.mjs your@email.com
import mysql from "mysql2/promise";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/set-admin.mjs <email>");
  process.exit(1);
}

const connection = await mysql.createConnection({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: process.env.DATABASE_NAME ?? "brumap",
});

const [result] = await connection.query(
  "UPDATE users SET role = 'admin' WHERE email = ?",
  [email]
);

if (result.affectedRows === 0) {
  console.error(`ไม่พบ user ที่ email: ${email}`);
  process.exit(1);
}

console.log(`ตั้ง role admin ให้ ${email} แล้ว — logout แล้ว login ใหม่ หรือ refresh หน้า profile`);

await connection.end();
