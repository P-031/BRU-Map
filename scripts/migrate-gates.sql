-- เพิ่มเวลาเปิด-ปิดสำหรับประตู (แต่ละประตูกำหนดเวลาไม่เท่ากันได้)
USE brumap;

ALTER TABLE locations
  ADD COLUMN open_time TIME NULL AFTER is_open,
  ADD COLUMN close_time TIME NULL AFTER open_time;

-- ตัวอย่าง: เพิ่มประตูใน phpMyAdmin หรือรัน INSERT ด้านล่าง (แก้พิกัดให้ตรงจริง)
-- type = 'gate', icon_type = 'gate'
-- ถ้ามี open_time + close_time แอปจะคำนวณเปิด/ปิดอัตโนมัติตามเวลา
