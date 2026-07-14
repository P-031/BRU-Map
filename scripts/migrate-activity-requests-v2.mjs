// เพิ่มคณะและชื่อห้องแบบข้อความในคำขอกิจกรรม
import mysql from "mysql2/promise";

const dbName = process.env.DATABASE_NAME ?? "brumap";

async function columnExists(connection, table, column) {
  const [rows] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = ? AND COLUMN_NAME = ?`,
    [dbName, table, column]
  );
  return rows.length > 0;
}

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST ?? "localhost",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: dbName,
    charset: "utf8mb4",
  });

  if (!(await columnExists(connection, "activity_requests", "faculty"))) {
    await connection.query(
      `ALTER TABLE activity_requests
       ADD COLUMN faculty VARCHAR(100) NULL AFTER description,
       ADD COLUMN room_text VARCHAR(100) NULL AFTER room_id`
    );
    console.log("Added faculty and room_text columns.");
  } else {
    console.log("Columns already exist, skipped.");
  }

  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
