// รัน migration เพิ่มคอลัมน์ open_time / close_time
import mysql from "mysql2/promise";

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST ?? "localhost",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: process.env.DATABASE_NAME ?? "brumap",
    charset: "utf8mb4",
  });

  const [columns] = await connection.query(
    `SELECT COLUMN_NAME FROM INFORMATION_SCHEMA.COLUMNS
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'locations' AND COLUMN_NAME = 'open_time'`,
    [process.env.DATABASE_NAME ?? "brumap"]
  );

  if (columns.length === 0) {
    await connection.query(
      `ALTER TABLE locations
       ADD COLUMN open_time TIME NULL AFTER is_open,
       ADD COLUMN close_time TIME NULL AFTER open_time`
    );
    console.log("Added open_time and close_time columns.");
  } else {
    console.log("Columns already exist, skipped.");
  }

  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
