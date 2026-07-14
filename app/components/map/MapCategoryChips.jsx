// แถบ chip กรองหมวดสถานที่บนแผนที่
"use client";

import {
  BookOpen,
  CalendarDays,
  GraduationCap,
  LayoutGrid,
  UtensilsCrossed,
  BedDouble,
} from "lucide-react";
import { mapCategories, markerKindColors } from "@/lib/map-categories";
import { activitiesSheetCollapsedHeight } from "@/lib/map-layout";

const categoryIcons = {
  all: LayoutGrid,
  canteen: UtensilsCrossed,
  academic: GraduationCap,
  dorm: BedDouble,
  library: BookOpen,
  activity: CalendarDays,
};

const categoryColors = {
  canteen: markerKindColors.canteen,
  academic: markerKindColors.academic,
  dorm: markerKindColors.dorm,
  library: markerKindColors.library,
  activity: "#e8710a",
};

export default function MapCategoryChips({
  activeCategory,
  onChange,
  raised = false,
  activitiesExpanded = false,
  showActivitiesBar = false,
}) {
  const bottom = raised
    ? "calc(min(55vh, 420px) + 10px)"
    : activitiesExpanded
      ? "calc(min(52vh, 420px) + 10px)"
      : showActivitiesBar
        ? activitiesSheetCollapsedHeight(12)
        : "20px";

  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom,
        zIndex: 25,
        display: "flex",
        gap: "8px",
        padding: "0 12px 4px",
        overflowX: "auto",
        WebkitOverflowScrolling: "touch",
        scrollbarWidth: "none",
        msOverflowStyle: "none",
      }}
    >
      {mapCategories.map((category) => {
        const Icon = categoryIcons[category.id];
        const isActive = activeCategory === category.id;
        const accentColor = categoryColors[category.id] ?? "#1a73e8";

        return (
          <button
            key={category.id}
            type="button"
            onClick={() => onChange(category.id)}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: "8px",
              padding: "10px 16px",
              border: isActive ? `1px solid ${accentColor}` : "1px solid #e0e0e0",
              borderRadius: "999px",
              backgroundColor: isActive ? "#e8f0fe" : "#ffffff",
              color: isActive ? accentColor : "#3c4043",
              fontSize: "14px",
              fontWeight: isActive ? 600 : 500,
              whiteSpace: "nowrap",
              flexShrink: 0,
              cursor: "pointer",
              boxShadow: "0 2px 8px rgba(0,0,0,0.12)",
            }}
          >
            <Icon
              size={16}
              strokeWidth={isActive ? 2.25 : 2}
              color={category.id === "all" ? (isActive ? accentColor : "#3c4043") : accentColor}
            />
            <span style={{ color: isActive ? accentColor : "#3c4043" }}>{category.label}</span>
          </button>
        );
      })}
    </div>
  );
}
