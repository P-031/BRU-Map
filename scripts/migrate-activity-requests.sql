-- ตารางคำขอแนะนำกิจกรรม + role admin
USE brumap;

-- เพิ่ม role admin (สร้าง account admin ใน phpMyAdmin โดยตรง ไม่ผ่านหน้าลงทะเบียน)
ALTER TABLE users
  MODIFY role ENUM('student', 'teacher', 'staff', 'external', 'admin') NOT NULL DEFAULT 'external';

CREATE TABLE IF NOT EXISTS activity_requests (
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
);

CREATE INDEX idx_activity_requests_status ON activity_requests(status);
CREATE INDEX idx_activity_requests_user_id ON activity_requests(user_id);
CREATE INDEX idx_activity_requests_start_at ON activity_requests(start_at);

-- สร้าง admin ตัวอย่าง (แก้ email/password ก่อนใช้จริง):
-- UPDATE users SET role = 'admin' WHERE email = 'admin@bru.ac.th';
