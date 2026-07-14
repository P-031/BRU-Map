// ดูข้อมูล locations ปัจจุบัน
import mysql from "mysql2/promise";

const connection = await mysql.createConnection({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: process.env.DATABASE_NAME ?? "brumap",
  charset: "utf8mb4",
});

const [locations] = await connection.query(
  "SELECT id, name, type FROM locations ORDER BY id"
);
console.log("Locations:", JSON.stringify(locations, null, 2));

const [fks] = await connection.query(`
  SELECT TABLE_NAME, COLUMN_NAME, CONSTRAINT_NAME
  FROM INFORMATION_SCHEMA.KEY_COLUMN_USAGE
  WHERE REFERENCED_TABLE_SCHEMA = ? AND REFERENCED_TABLE_NAME = 'locations'
`, [process.env.DATABASE_NAME ?? "brumap"]);
console.log("\nForeign keys:", JSON.stringify(fks, null, 2));

await connection.end();
