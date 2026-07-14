// เชื่อมต่อ MySQL ผ่าน connection pool (ใช้ร่วมทั้งโปรเจกต์)
import mysql from "mysql2/promise";

// อ่านค่าจาก .env.local — default เป็น XAMPP local
const pool = mysql.createPool({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: process.env.DATABASE_NAME ?? "brumap",
  charset: "utf8mb4", // รองรับภาษาไทย
  waitForConnections: true,
  connectionLimit: 10,
});

export default pool;
