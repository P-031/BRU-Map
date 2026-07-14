-- ตารางเรียนส่วนตัวของผู้ใช้
CREATE TABLE IF NOT EXISTS schedule_entries (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  course_code VARCHAR(30) NULL,
  course_name VARCHAR(200) NOT NULL,
  day_of_week TINYINT NOT NULL COMMENT '0=อาทิตย์ ... 6=เสาร์',
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  room_text VARCHAR(100) NULL,
  room_id INT NULL,
  location_id INT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_schedule_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT fk_schedule_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL,
  CONSTRAINT fk_schedule_location FOREIGN KEY (location_id) REFERENCES locations(id) ON DELETE SET NULL,
  INDEX idx_schedule_user_day (user_id, day_of_week)
);
