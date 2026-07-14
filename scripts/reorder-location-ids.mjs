// เรียง id ของ locations:
// 1) อาคาร N → id N (เลขซ้ำไปต่อท้ายกลุ่มอาคาร)
// 2) ที่ไม่มี "อาคาร" → a-z ต่อท้ายสุด
// ใช้: node --env-file=.env.local scripts/reorder-location-ids.mjs
import mysql from "mysql2/promise";

const dbName = process.env.DATABASE_NAME ?? "brumap";
const TEMP_OFFSET = 100_000;

function extractBuildingNumber(name) {
  const match = name.trim().match(/^อาคาร\s*(\d+)/);
  return match ? Number.parseInt(match[1], 10) : null;
}

const connection = await mysql.createConnection({
  host: process.env.DATABASE_HOST ?? "localhost",
  port: Number(process.env.DATABASE_PORT ?? 3306),
  user: process.env.DATABASE_USER ?? "root",
  password: process.env.DATABASE_PASSWORD ?? "",
  database: dbName,
  charset: "utf8mb4",
});

const [rows] = await connection.query("SELECT id, name FROM locations ORDER BY id");
const locations = rows;

const buildings = [];
const others = [];

for (const loc of locations) {
  const num = extractBuildingNumber(loc.name);
  if (num != null) buildings.push({ ...loc, num });
  else others.push(loc);
}

others.sort((a, b) => a.name.trim().localeCompare(b.name.trim(), "th"));

const byNumber = new Map();
for (const loc of buildings) {
  if (!byNumber.has(loc.num)) byNumber.set(loc.num, []);
  byNumber.get(loc.num).push(loc);
}

const usedIds = new Set();
const mapping = new Map();
const duplicateBuildings = [];

for (const num of [...byNumber.keys()].sort((a, b) => a - b)) {
  const group = byNumber.get(num);
  group.sort((a, b) => a.name.trim().localeCompare(b.name.trim(), "th"));

  mapping.set(group[0].id, num);
  usedIds.add(num);

  for (let i = 1; i < group.length; i++) {
    duplicateBuildings.push(group[i]);
  }
}

let nextId = buildings.length > 0 ? Math.max(...buildings.map((b) => b.num)) + 1 : 1;

for (const loc of duplicateBuildings) {
  while (usedIds.has(nextId)) nextId += 1;
  mapping.set(loc.id, nextId);
  usedIds.add(nextId);
  nextId += 1;
}

if (usedIds.size > 0) {
  nextId = Math.max(...usedIds) + 1;
}

for (const loc of others) {
  while (usedIds.has(nextId)) nextId += 1;
  mapping.set(loc.id, nextId);
  usedIds.add(nextId);
  nextId += 1;
}

const plan = [...mapping.entries()]
  .map(([oldId, newId]) => ({
    oldId,
    newId,
    name: locations.find((l) => l.id === oldId)?.name?.trim(),
    kind: extractBuildingNumber(locations.find((l) => l.id === oldId)?.name ?? "") != null ? "อาคาร" : "อื่นๆ",
  }))
  .sort((a, b) => a.newId - b.newId);

console.log("=== แผนเรียง id ใหม่ ===");
for (const { oldId, newId, name, kind } of plan) {
  const mark = oldId === newId ? " " : "*";
  console.log(`${mark} id ${String(newId).padStart(2)} ← ${String(oldId).padStart(2)}  [${kind}] ${name}`);
}

const changes = plan.filter(({ oldId, newId }) => oldId !== newId);

if (changes.length === 0) {
  console.log("\nไม่มีอะไรต้องเปลี่ยน");
  await connection.end();
  process.exit(0);
}

console.log(`\nจะอัปเดต ${changes.length} แถว`);

await connection.beginTransaction();

try {
  await connection.query("SET FOREIGN_KEY_CHECKS = 0");

  for (const [oldId] of mapping) {
    await connection.query("UPDATE locations SET id = ? WHERE id = ?", [oldId + TEMP_OFFSET, oldId]);
  }

  for (const [oldId, newId] of mapping) {
    await connection.query("UPDATE locations SET id = ? WHERE id = ?", [newId, oldId + TEMP_OFFSET]);
  }

  for (const [oldId, newId] of mapping) {
    if (oldId === newId) continue;
    await connection.query("UPDATE rooms SET location_id = ? WHERE location_id = ?", [newId, oldId]);
    await connection.query("UPDATE location_images SET location_id = ? WHERE location_id = ?", [
      newId,
      oldId,
    ]);
    await connection.query("UPDATE activity_requests SET location_id = ? WHERE location_id = ?", [
      newId,
      oldId,
    ]);
    await connection.query("UPDATE locations SET parent_id = ? WHERE parent_id = ?", [newId, oldId]);
  }

  const maxId = Math.max(...usedIds);
  await connection.query("ALTER TABLE locations AUTO_INCREMENT = ?", [maxId + 1]);

  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
  await connection.commit();

  console.log("\n✓ เรียง id สำเร็จ");
} catch (error) {
  await connection.query("SET FOREIGN_KEY_CHECKS = 1");
  await connection.rollback();
  console.error("\n✗ ล้มเหลว — rollback แล้ว:", error.message);
  process.exit(1);
}

await connection.end();
