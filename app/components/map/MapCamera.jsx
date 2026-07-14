// เลื่อนกล้องแผนที่ไปยังสถานที่ที่เลือก
"use client";

import { useEffect } from "react";
import { useMap } from "@vis.gl/react-google-maps";

export default function MapCamera({ target, zoom = 18 }) {
  const map = useMap();

  useEffect(() => {
    if (!map || !target) return;

    // pan ไปพิกัดแล้ว zoom เข้า
    map.panTo({ lat: target.latitude, lng: target.longitude });
    map.setZoom(zoom);
  }, [map, target, zoom]);

  return null;
}
