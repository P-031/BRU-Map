// หมวดกรองสถานที่บนแผนที่ — chip แบบ Google Maps
export type MapCategoryId =
  | "all"
  | "canteen"
  | "academic"
  | "dorm"
  | "library"
  | "activity";

export type MapCategory = {
  id: MapCategoryId;
  label: string;
};

export const mapCategories: MapCategory[] = [
  { id: "all", label: "ทั้งหมด" },
  { id: "canteen", label: "ศูนย์อาหาร" },
  { id: "academic", label: "อาคารเรียน" },
  { id: "dorm", label: "หอพัก" },
  { id: "library", label: "ห้องสมุด" },
  { id: "activity", label: "กิจกรรม" },
];

type LocationLike = {
  id: number;
  name: string;
  type: string | null;
  icon_type: string | null;
};

function normalizedName(location: LocationLike): string {
  return location.name.trim();
}

function isCanteen(location: LocationLike): boolean {
  const name = normalizedName(location);
  return name.includes("ศูนย์อาหาร") || name.includes("คาเฟ่");
}

function isDorm(location: LocationLike): boolean {
  return normalizedName(location).includes("หอพัก");
}

function isLibrary(location: LocationLike): boolean {
  return location.type === "library" || location.icon_type === "library";
}

function isAcademicBuilding(location: LocationLike): boolean {
  const name = normalizedName(location);

  if (isCanteen(location) || isDorm(location) || isLibrary(location)) return false;
  if (isGate(location)) return false;
  if (name.includes("โรงแรม") || name.includes("สนาม") || name.includes("สระว่าย")) return false;
  if (name.includes("กองทุน") || name.includes("กองอาคาร")) return false;

  if (location.type === "faculty" || location.icon_type === "faculty") return true;
  if (/^อาคาร/.test(name)) return true;
  if (name.includes("BRU DOME")) return true;
  if (name.includes("หอประชุม")) return true;
  if (name.includes("โรงเรียนสาธิต")) return true;
  if (name.includes("นวัตปัญญา")) return true;

  return false;
}

function isGate(location: LocationLike): boolean {
  return location.type === "gate" || location.icon_type === "gate";
}

export type MarkerKind = "canteen" | "academic" | "dorm" | "library" | "gate" | "other";

export const markerKindColors: Record<MarkerKind, string> = {
  canteen: "#e8710a",
  academic: "#1a73e8",
  dorm: "#7b1fa2",
  library: "#188038",
  gate: "#9334e6",
  other: "#5f6368",
};

// ไอคอน marker ตามหมวดเดียวกับ chip กรอง
export function getLocationMarkerKind(location: LocationLike): MarkerKind {
  if (isGate(location)) return "gate";
  if (isLibrary(location)) return "library";
  if (isCanteen(location)) return "canteen";
  if (isDorm(location)) return "dorm";
  if (isAcademicBuilding(location)) return "academic";
  return "other";
}

export function locationMatchesCategory(
  location: LocationLike,
  categoryId: MapCategoryId,
  activityLocationIds: Set<number>
): boolean {
  switch (categoryId) {
    case "all":
      return true;
    case "canteen":
      return isCanteen(location);
    case "academic":
      return isAcademicBuilding(location);
    case "dorm":
      return isDorm(location);
    case "library":
      return isLibrary(location);
    case "activity":
      return activityLocationIds.has(location.id);
    default:
      return true;
  }
}

export function filterLocationsByCategory<T extends LocationLike>(
  locations: T[],
  categoryId: MapCategoryId,
  activityLocationIds: Set<number>
): T[] {
  if (categoryId === "all") return locations;
  return locations.filter((location) =>
    locationMatchesCategory(location, categoryId, activityLocationIds)
  );
}

// อาคาร/สถานที่สำคัญ — แสดงตอนซูมออก (ลด marker ทับกัน)
export function isImportantMapLocation(location: LocationLike, hasActivity: boolean): boolean {
  if (hasActivity) return true;

  const name = normalizedName(location);
  if (isLibrary(location)) return true;
  if (name.includes("ศูนย์อาหาร")) return true;
  if (isAcademicBuilding(location)) return true;
  if (name.includes("BRU DOME")) return true;

  return false;
}

export const MAP_ZOOM_SHOW_ALL = 16;
