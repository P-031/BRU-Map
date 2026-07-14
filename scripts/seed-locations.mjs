import mysql from "mysql2/promise";

const seedLocations = [
  {
    name: "อาคาร 17 นวัตปัญญา มหาวิทยาลัยราชภัฏบุรีรัมย์",
    type: "building",
    description: "อาคารเรียนและสำนักงานคณะ",
    latitude: 14.99085,
    longitude: 103.10265,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "building",
    rooms: [
      { code: "T17-101", name: "ห้อง 101", capacity: 40 },
      { code: "T17-201", name: "ห้อง 201", capacity: 35 },
    ],
  },
  {
    name: "ศูนย์วิทยบริการ (หอสมุด)",
    type: "library",
    description: "หอสมุดและแหล่งเรียนรู้ของมหาวิทยาลัย",
    latitude: 14.9902,
    longitude: 103.1018,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "library",
    rooms: [{ code: "LIB-001", name: "ห้องอ่านหนังสือ", capacity: 80 }],
  },
  {
    name: "คณะวิทยาการจัดการ",
    type: "faculty",
    description: "อาคารคณะวิทยาการจัดการ",
    latitude: 14.9911,
    longitude: 103.1031,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "faculty",
    rooms: [{ code: "MGMT-301", name: "ห้องประชุม", capacity: 50 }],
  },
  {
    name: "อาคาร 25 คณะมนุษยศาสตร์และสังคมศาสตร์",
    type: "faculty",
    description: "อาคารเรียนคณะมนุษยศาสตร์และสังคมศาสตร์",
    latitude: 14.9899,
    longitude: 103.1029,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "faculty",
    rooms: [],
  },
  {
    name: "คณะวิทยาศาสตร์",
    type: "faculty",
    description: "อาคารเรียนคณะวิทยาศาสตร์",
    latitude: 14.9905,
    longitude: 103.1015,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "faculty",
    rooms: [],
  },
  // ประตู — แก้พิกัดและเวลาให้ตรงจริง
  {
    name: "ประตูทางเข้าหลัก",
    type: "gate",
    description: "ทางเข้าหลักด้านถนน",
    latitude: 14.990411,
    longitude: 103.102273,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "gate",
    open_time: "06:00:00",
    close_time: "20:00:00",
    rooms: [],
  },
  {
    name: "ประตูด้านหลัง",
    type: "gate",
    description: "ทางเข้าด้านหลังมหาวิทยาลัย",
    latitude: 14.9895,
    longitude: 103.1012,
    address: "มหาวิทยาลัยราชภัฏบุรีรัมย์ จ.บุรีรัมย์",
    icon_type: "gate",
    open_time: "07:00:00",
    close_time: "18:00:00",
    rooms: [],
  },
];

async function main() {
  const connection = await mysql.createConnection({
    host: process.env.DATABASE_HOST ?? "localhost",
    port: Number(process.env.DATABASE_PORT ?? 3306),
    user: process.env.DATABASE_USER ?? "root",
    password: process.env.DATABASE_PASSWORD ?? "",
    database: process.env.DATABASE_NAME ?? "brumap",
    charset: "utf8mb4",
  });

  await connection.query("SET NAMES utf8mb4");
  await connection.query("DELETE FROM rooms");
  await connection.query("DELETE FROM location_images");
  await connection.query("DELETE FROM locations");
  await connection.query("ALTER TABLE locations AUTO_INCREMENT = 1");

  for (const item of seedLocations) {
    const [result] = await connection.query(
      `INSERT INTO locations
        (name, type, description, latitude, longitude, address, is_open, open_time, close_time, icon_type)
       VALUES (?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`,
      [
        item.name,
        item.type,
        item.description,
        item.latitude,
        item.longitude,
        item.address,
        item.open_time ?? null,
        item.close_time ?? null,
        item.icon_type,
      ]
    );

    const locationId = result.insertId;

    for (const room of item.rooms) {
      await connection.query(
        `INSERT INTO rooms (code, name, location_id, capacity)
         VALUES (?, ?, ?, ?)`,
        [room.code, room.name, locationId, room.capacity]
      );
    }
  }

  const [rows] = await connection.query("SELECT id, name FROM locations");
  console.log(rows);
  await connection.end();
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
