// คำนวณและวาดเส้นทางเดินจากตำแหน่งปัจจุบันไปยังปลายทาง
"use client";

import { useEffect, useMemo, useState } from "react";
import { Marker, Polyline, useMap } from "@vis.gl/react-google-maps";

export default function MapRoute({ destination, active, onRouteReady, onError }) {
  const map = useMap();
  const [path, setPath] = useState([]);
  const [userPosition, setUserPosition] = useState(null);

  const userMarkerIcon = useMemo(() => {
    if (typeof google === "undefined") return undefined;
    return {
      path: google.maps.SymbolPath.CIRCLE,
      scale: 9,
      fillColor: "#4285F4",
      fillOpacity: 1,
      strokeColor: "#ffffff",
      strokeWeight: 2,
    };
  }, [map]);

  useEffect(() => {
    if (!map || !active || !destination) {
      setPath([]);
      setUserPosition(null);
      return;
    }

    let cancelled = false;

    // ขอตำแหน่ง GPS แล้วเรียก Directions API
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        if (cancelled) return;

        const origin = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        setUserPosition(origin);

        const service = new google.maps.DirectionsService();
        service.route(
          {
            origin,
            destination: { lat: destination.latitude, lng: destination.longitude },
            travelMode: google.maps.TravelMode.WALKING,
          },
          (result, status) => {
            if (cancelled) return;

            if (status !== google.maps.DirectionsStatus.OK || !result?.routes[0]) {
              onError?.("ไม่สามารถคำนวณเส้นทางได้");
              return;
            }

            const route = result.routes[0];
            const leg = route.legs[0];
            const routePath = route.overview_path.map((point) => ({
              lat: point.lat(),
              lng: point.lng(),
            }));

            setPath(routePath);

            if (route.bounds) {
              map.fitBounds(route.bounds, { top: 120, bottom: 300, left: 48, right: 48 });
            }

            onRouteReady?.({
              distance: leg.distance?.text ?? "",
              duration: leg.duration?.text ?? "",
              steps: leg.steps.map((step) => ({
                instruction: step.instructions.replace(/<[^>]*>/g, ""),
                distance: step.distance?.text ?? "",
              })),
            });
          }
        );
      },
      () => {
        if (!cancelled) {
          onError?.("ไม่สามารถเข้าถึงตำแหน่งของคุณได้ กรุณาอนุญาตใช้ GPS");
        }
      },
      { enableHighAccuracy: true, timeout: 15000 }
    );

    return () => {
      cancelled = true;
    };
  }, [map, active, destination, onError, onRouteReady]);

  if (!active) return null;

  return (
    <>
      {userPosition && (
        <Marker position={userPosition} title="ตำแหน่งของคุณ" icon={userMarkerIcon} />
      )}
      {path.length > 0 && (
        <Polyline
          path={path}
          strokeColor="#1a73e8"
          strokeWeight={6}
          strokeOpacity={0.9}
        />
      )}
    </>
  );
}
