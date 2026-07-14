// ค้นหาและแทนที่ "ตึก" เป็น "อาคาร" ใน database
import mysql from "mysql2/promise";

const dbName = process.env.DATABASE_NAME ?? "brumap";

const textColumns = [
  { table: "locations", columns: ["name", "description", "address"] },
  { table: "rooms", columns: ["code", "name"] },
  { table: "activity_requests", columns: ["title", "description", "room_text", "admin_note"] },
  { table: "users", columns: ["full_name", "faculty"] },
];

const connection = await mysql.createConnection({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: dbName,
  charset: "utf8mb4",
});

console.log("=== ก่อนแก้ไข ===");
for (const { table, columns } of textColumns) {
  for (const column of columns) {
    const [rows] = await connection.query(
      `SELECT id, \`${column}\` AS value FROM \`${table}\` WHERE \`${column}\` LIKE ?`,
      ["%ตึก%"]
    );
    if (rows.length > 0) {
      console.log(`\n${table}.${column}:`);
      for (const row of rows) {
        console.log(`  id=${row.id}: ${row.value}`);
      }
    }
  }
}

console.log("\n=== กำลังอัปเดต ===");
let totalUpdated = 0;

for (const { table, columns } of textColumns) {
  for (const column of columns) {
    const [result] = await connection.query(
      `UPDATE \`${table}\` SET \`${column}\` = REPLACE(\`${column}\`, 'ตึก', 'อาคาร') WHERE \`${column}\` LIKE ?`,
      ["%ตึก%"]
    );
    if (result.affectedRows > 0) {
      console.log(`${table}.${column}: อัปเดต ${result.affectedRows} แถว`);
      totalUpdated += result.affectedRows;
    }
  }
}

console.log(`\nรวมอัปเดต ${totalUpdated} แถว`);

console.log("\n=== หลังแก้ไข (ตรวจสอบ) ===");
for (const { table, columns } of textColumns) {
  for (const column of columns) {
    const [remaining] = await connection.query(
      `SELECT COUNT(*) AS count FROM \`${table}\` WHERE \`${column}\` LIKE ?`,
      ["%ตึก%"]
    );
    if (remaining[0].count > 0) {
      console.log(`⚠ ${table}.${column}: ยังเหลือ "ตึก" ${remaining[0].count} แถว`);
    }
  }
}

await connection.end();
