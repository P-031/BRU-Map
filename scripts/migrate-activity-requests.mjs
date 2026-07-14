// รัน migration ตาราง activity_requests + role admin
import mysql from "mysql2/promise";
import bcrypt from "bcryptjs";

const dbName = process.env.DATABASE_NAME ?? "brumap";

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST ?? "localhost",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: dbName,
    charset: "utf8mb4",
  });

  // เพิ่ม role admin ใน ENUM
  await connection.query(
    `ALTER TABLE users
     MODIFY role ENUM('student', 'teacher', 'staff', 'external', 'admin') NOT NULL DEFAULT 'external'`
  );
  console.log("Updated users.role to include admin.");

  const [tables] = await connection.query(
    `SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES
     WHERE TABLE_SCHEMA = ? AND TABLE_NAME = 'activity_requests'`,
    [dbName]
  );

  if (tables.length === 0) {
    await connection.query(`
      CREATE TABLE activity_requests (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        title VARCHAR(255) NOT NULL,
        description TEXT NULL,
        requester_type ENUM('student', 'teacher', 'staff', 'external') NOT NULL,
        location_id INT NULL,
        room_id INT NULL,
        start_at DATETIME NOT NULL,
        end_at DATETIME NOT NULL,
        status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
        admin_id INT NULL,
        admin_note TEXT NULL,
        reviewed_at DATETIME NULL,
        created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT fk_activity_requests_user
          FOREIGN KEY (user_id) REFERENCES users(id),
        CONSTRAINT fk_activity_requests_admin
          FOREIGN KEY (admin_id) REFERENCES users(id) ON DELETE SET NULL,
        CONSTRAINT fk_activity_requests_location
          FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
        CONSTRAINT fk_activity_requests_room
          FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
      )
    `);

    await connection.query(
      "CREATE INDEX idx_activity_requests_status ON activity_requests(status)"
    );
    await connection.query(
      "CREATE INDEX idx_activity_requests_user_id ON activity_requests(user_id)"
    );
    await connection.query(
      "CREATE INDEX idx_activity_requests_start_at ON activity_requests(start_at)"
    );

    console.log("Created activity_requests table.");
  } else {
    console.log("activity_requests table already exists, skipped.");
  }

  // สร้าง admin ตัวอย่างถ้ายังไม่มี (รหัสผ่าน: admin1234)
  const adminEmail = "admin@bru.ac.th";
  const [existing] = await connection.query(
    "SELECT id FROM users WHERE email = ? LIMIT 1",
    [adminEmail]
  );

  if (existing.length === 0) {
    const passwordHash = await bcrypt.hash("admin1234", 10);
    await connection.query(
      `INSERT INTO users
        (username, password_hash, full_name, email, role, auth_provider)
       VALUES (?, ?, ?, ?, 'admin', 'local')`,
      ["admin", passwordHash, "ผู้ดูแลระบบ", adminEmail]
    );
    console.log(`Created sample admin: ${adminEmail} / admin1234`);
  } else {
    await connection.query("UPDATE users SET role = 'admin' WHERE email = ?", [adminEmail]);
    console.log(`Set role=admin for existing user: ${adminEmail}`);
  }

  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
