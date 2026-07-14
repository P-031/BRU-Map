// marker บนแผนที่ — chip + Lucide icon + ชื่อด้านบน + ซ่อนตอนซูมออก
"use client";

import { useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  BedDouble,
  DoorOpen,
  GraduationCap,
  MapPin,
  UtensilsCrossed,
} from "lucide-react";
import { AdvancedMarker, Marker, useMap } from "@vis.gl/react-google-maps";
import {
  getLocationMarkerKind,
  isImportantMapLocation,
  MAP_ZOOM_SHOW_ALL,
  markerKindColors,
} from "@/lib/map-categories";
import { formatMapLocationLabel } from "@/lib/location-label";
import { lucideIconToSvgInner } from "@/lib/map-lucide-icon";

const markerIcons = {
  canteen: UtensilsCrossed,
  academic: GraduationCap,
  dorm: BedDouble,
  library: BookOpen,
  gate: DoorOpen,
  other: MapPin,
};

const labelStyle = {
  position: "absolute",
  bottom: "100%",
  left: "50%",
  transform: "translateX(-50%)",
  marginBottom: "4px",
  fontSize: "11px",
  fontWeight: 600,
  color: "#202124",
  whiteSpace: "nowrap",
  maxWidth: "120px",
  overflow: "hidden",
  textOverflow: "ellipsis",
  fontFamily: "Arial, Helvetica, sans-serif",
  textShadow:
    "0 0 3px #ffffff, 0 0 3px #ffffff, 1px 1px 0 #ffffff, -1px -1px 0 #ffffff",
  pointerEvents: "none",
};

function escapeXml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function useMapZoom(defaultZoom = 16) {
  const map = useMap();
  const [zoom, setZoom] = useState(defaultZoom);

  useEffect(() => {
    if (!map) return;

    const updateZoom = () => setZoom(map.getZoom() ?? defaultZoom);
    updateZoom();

    const listener = map.addListener("zoom_changed", updateZoom);
    return () => listener.remove();
  }, [map, defaultZoom]);

  return zoom;
}

function createChipMarkerIcon(kind, isSelected, hasActivity, label) {
  const Icon = markerIcons[kind];
  const iconColor = isSelected ? "#1a73e8" : markerKindColors[kind];
  const borderColor = isSelected ? "#1a73e8" : "#e0e0e0";
  const iconInner = lucideIconToSvgInner(Icon, iconColor);
  const width = Math.min(96, Math.max(44, label.length * 7 + 16));
  const chipX = width / 2;
  const chipY = 38;
  const activityDot = hasActivity
    ? `<circle cx="${chipX + 10}" cy="${chipY - 10}" r="5" fill="#e8710a" stroke="#ffffff" stroke-width="2"/>`
    : "";

  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="56" viewBox="0 0 ${width} 56">
      <text x="${chipX}" y="12" text-anchor="middle" font-family="Arial,sans-serif" font-size="10" font-weight="600" fill="#202124" stroke="#ffffff" stroke-width="2" paint-order="stroke">${escapeXml(label)}</text>
      <circle cx="${chipX}" cy="${chipY}" r="18" fill="#ffffff" stroke="${borderColor}" stroke-width="2"/>
      <g transform="translate(${chipX - 12} ${chipY - 12})">${iconInner}</g>
      ${activityDot}
    </svg>
  `;

  return {
    url: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    scaledSize: { width, height: 56 },
    anchor: { x: chipX, y: chipY },
  };
}

function MapMarkerChip({ kind, isSelected, hasActivity, label }) {
  const Icon = markerIcons[kind];
  const iconColor = isSelected ? "#1a73e8" : markerKindColors[kind];
  const borderColor = isSelected ? "#1a73e8" : "#e0e0e0";

  return (
    <div
      style={{
        position: "relative",
        width: "40px",
        height: "40px",
        overflow: "visible",
        transform: isSelected ? "scale(1.12)" : "scale(1)",
        transition: "transform 0.15s ease",
      }}
    >
      <span style={labelStyle}>{label}</span>
      <div
        style={{
          width: "40px",
          height: "40px",
          borderRadius: "50%",
          backgroundColor: "#ffffff",
          border: `2px solid ${borderColor}`,
          boxShadow: "0 2px 8px rgba(0,0,0,0.15)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          color: iconColor,
        }}
      >
        <Icon size={18} strokeWidth={2.25} color={iconColor} />
      </div>
      {hasActivity && (
        <div
          style={{
            position: "absolute",
            top: "-2px",
            right: "-2px",
            width: "12px",
            height: "12px",
            borderRadius: "50%",
            backgroundColor: "#e8710a",
            border: "2px solid #ffffff",
            boxShadow: "0 1px 4px rgba(0,0,0,0.2)",
          }}
          title="มีกิจกรรมแนะนำ"
        />
      )}
    </div>
  );
}

export default function LocationMarkers({
  locations,
  selectedId,
  onSelect,
  useAdvancedMarkers = false,
  activityLocationIds = new Set(),
}) {
  const zoom = useMapZoom();

  const visibleLocations = useMemo(() => {
    if (zoom >= MAP_ZOOM_SHOW_ALL) return locations;

    return locations.filter((location) => {
      if (location.id === selectedId) return true;
      return isImportantMapLocation(location, activityLocationIds.has(location.id));
    });
  }, [locations, zoom, selectedId, activityLocationIds]);

  return visibleLocations.map((location) => {
    const isSelected = selectedId === location.id;
    const hasActivity = activityLocationIds.has(location.id);
    const kind = getLocationMarkerKind(location);
    const label = formatMapLocationLabel(location.name);
    const position = { lat: location.latitude, lng: location.longitude };

    if (useAdvancedMarkers) {
      return (
        <AdvancedMarker
          key={location.id}
          position={position}
          anchorLeft="50%"
          anchorTop="50%"
          onClick={() => onSelect(location.id)}
        >
          <MapMarkerChip
            kind={kind}
            isSelected={isSelected}
            hasActivity={hasActivity}
            label={label}
          />
        </AdvancedMarker>
      );
    }

    return (
      <Marker
        key={location.id}
        position={position}
        title={hasActivity ? `${location.name} (มีกิจกรรม)` : location.name}
        icon={createChipMarkerIcon(kind, isSelected, hasActivity, label)}
        onClick={() => onSelect(location.id)}
      />
    );
  });
}

export { markerIcons };
