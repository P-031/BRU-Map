-- อัปเดตตาราง users สำหรับ login แบบ local + Google
USE brumap;

ALTER TABLE users
  MODIFY password_hash VARCHAR(255) NULL,
  MODIFY email VARCHAR(255) NOT NULL,
  MODIFY role ENUM('student', 'teacher', 'staff', 'external') NOT NULL DEFAULT 'external';

ALTER TABLE users
  ADD COLUMN student_id VARCHAR(20) NULL AFTER full_name,
  ADD COLUMN faculty VARCHAR(100) NULL AFTER role,
  ADD COLUMN google_id VARCHAR(255) NULL AFTER password_hash,
  ADD COLUMN auth_provider ENUM('local', 'google') NOT NULL DEFAULT 'local' AFTER google_id,
  ADD COLUMN created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP;

ALTER TABLE users
  ADD UNIQUE KEY uq_users_email (email),
  ADD UNIQUE KEY uq_users_google_id (google_id),
  ADD UNIQUE KEY uq_users_student_id (student_id);
