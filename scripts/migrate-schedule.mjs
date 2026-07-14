// รัน migration ตาราง schedule_entries
import fs from "fs";
import mysql from "mysql2/promise";

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST ?? "localhost",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: process.env.DATABASE_NAME ?? "brumap",
    charset: "utf8mb4",
    multipleStatements: true,
  });

  const sql = fs.readFileSync(new URL("./migrate-schedule.sql", import.meta.url), "utf8");
  await connection.query(sql);
  console.log("schedule_entries table ready.");
  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
