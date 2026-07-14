-- อัปเดตตาราง locations สำหรับแผนที่และค้นหา
USE brumap;

ALTER TABLE locations
  ADD COLUMN latitude DECIMAL(10, 8) NULL AFTER description,
  ADD COLUMN longitude DECIMAL(11, 8) NULL AFTER latitude,
  ADD COLUMN address VARCHAR(255) NULL AFTER longitude,
  ADD COLUMN image_url VARCHAR(255) NULL AFTER address,
  ADD COLUMN is_open TINYINT(1) NOT NULL DEFAULT 1 AFTER image_url,
  ADD COLUMN icon_type VARCHAR(30) NULL DEFAULT 'building' AFTER is_open;

CREATE TABLE IF NOT EXISTS location_images (
  id INT AUTO_INCREMENT PRIMARY KEY,
  location_id INT NOT NULL,
  image_url VARCHAR(255) NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  CONSTRAINT fk_location_images_location
    FOREIGN KEY (location_id) REFERENCES locations(id)
    ON DELETE CASCADE
);

CREATE INDEX idx_locations_name ON locations(name);
CREATE INDEX idx_locations_lat_lng ON locations(latitude, longitude);

-- ใส่ข้อมูลตัวอย่างด้วย: node scripts/seed-locations.mjs
