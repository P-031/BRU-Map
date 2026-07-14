// หน้าแผนที่หลัก — รวม search, marker, bottom sheet, camera, นำทางในแอป
"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { APIProvider, Map as GoogleMap } from "@vis.gl/react-google-maps";
import MapSearchBar from "@/app/components/map/MapSearchBar";
import LocationMarkers from "@/app/components/map/LocationMarkers";
import LocationBottomSheet from "@/app/components/map/LocationBottomSheet";
import MapCamera from "@/app/components/map/MapCamera";
import MapRoute from "@/app/components/map/MapRoute";
import NavigationPanel from "@/app/components/map/NavigationPanel";
import MapCategoryChips from "@/app/components/map/MapCategoryChips";
import ActivitiesBottomSheet from "@/app/components/map/ActivitiesBottomSheet";
import { filterLocationsByCategory } from "@/lib/map-categories";
import { bruMapStyles } from "@/lib/map-styles";

// จุดกลางแผนที่ (มหาวิทยาลัยราชภัฏบุรีรัมย์)
const defaultPosition = { lat: 14.990411, lng: 103.102273 };
const MAP_ID = process.env.NEXT_PUBLIC_GOOGLE_MAP_ID;

export default function MapContent() {
  return (
    <Suspense fallback={null}>
      <MapContentInner />
    </Suspense>
  );
}

function MapContentInner() {
  const searchParams = useSearchParams();
  const deepLinkLocationId = searchParams.get("locationId");
  const deepLinkNavigate = searchParams.get("navigate") === "1";
  const [deepLinkHandled, setDeepLinkHandled] = useState(false);
  const [locations, setLocations] = useState([]);
  const [activities, setActivities] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchLoading, setSearchLoading] = useState(false);
  const [selectedId, setSelectedId] = useState(null);
  const [selectedLocation, setSelectedLocation] = useState(null);
  const [cameraTarget, setCameraTarget] = useState(null);
  const [isNavigating, setIsNavigating] = useState(false);
  const [routeInfo, setRouteInfo] = useState(null);
  const [navError, setNavError] = useState("");
  const [activeCategory, setActiveCategory] = useState("all");
  const [activitiesExpanded, setActivitiesExpanded] = useState(false);

  useEffect(() => {
    async function loadLocations() {
      const response = await fetch("/api/locations");
      if (!response.ok) return;
      const data = await response.json();
      setLocations(data.locations ?? []);
    }

    loadLocations();
  }, []);

  useEffect(() => {
    async function loadActivities() {
      const response = await fetch("/api/activity-requests");
      if (!response.ok) return;
      const data = await response.json();
      setActivities(data.activities ?? []);
    }

    loadActivities();
  }, []);

  const activitiesByLocationId = useMemo(() => {
    const map = new Map();
    for (const activity of activities) {
      if (!activity.locationId) continue;
      if (!map.has(activity.locationId)) map.set(activity.locationId, []);
      map.get(activity.locationId).push(activity);
    }
    return map;
  }, [activities]);

  const activityLocationIds = useMemo(
    () => new Set(activities.map((activity) => activity.locationId).filter(Boolean)),
    [activities]
  );

  const selectedActivities = selectedLocation
    ? activitiesByLocationId.get(selectedLocation.id) ?? []
    : [];

  const filteredLocations = useMemo(
    () => filterLocationsByCategory(locations, activeCategory, activityLocationIds),
    [locations, activeCategory, activityLocationIds]
  );

  useEffect(() => {
    if (!selectedLocation) return;
    const stillVisible = filteredLocations.some((item) => item.id === selectedLocation.id);
    if (!stillVisible) {
      setSelectedId(null);
      setSelectedLocation(null);
    }
  }, [filteredLocations, selectedLocation]);

  useEffect(() => {
    const query = searchQuery.trim();
    if (!query) {
      setSearchResults([]);
      setSearchLoading(false);
      return;
    }

    setSearchLoading(true);
    const timer = setTimeout(async () => {
      const response = await fetch(`/api/locations/search?q=${encodeURIComponent(query)}`);
      if (!response.ok) {
        setSearchResults([]);
        setSearchLoading(false);
        return;
      }

      const data = await response.json();
      setSearchResults(data.locations ?? []);
      setSearchLoading(false);
    }, 300);

    return () => clearTimeout(timer);
  }, [searchQuery]);

  const selectLocation = useCallback(async (locationSummary, options = {}) => {
    setSelectedId(locationSummary.id);
    setSearchQuery(locationSummary.name);
    setIsSearchOpen(false);
    setCameraTarget(locationSummary);
    setRouteInfo(null);
    setNavError("");

    if (!options.keepNavigation) {
      setIsNavigating(false);
    }

    const response = await fetch(`/api/locations/${locationSummary.id}`);
    if (!response.ok) return;

    const data = await response.json();
    setSelectedLocation(data.location ?? null);

    if (options.startNavigation) {
      setIsNavigating(true);
    }
  }, []);

  useEffect(() => {
    if (deepLinkHandled || !deepLinkLocationId || locations.length === 0) return;

    const locationId = Number(deepLinkLocationId);
    if (!Number.isInteger(locationId)) return;

    const summary = locations.find((item) => item.id === locationId);
    if (!summary) return;

    setDeepLinkHandled(true);
    selectLocation(summary, {
      startNavigation: deepLinkNavigate,
      keepNavigation: deepLinkNavigate,
    });
  }, [deepLinkHandled, deepLinkLocationId, deepLinkNavigate, locations, selectLocation]);

  const handleMarkerSelect = useCallback(
    async (locationId) => {
      const summary = locations.find((item) => item.id === locationId);
      if (summary) {
        await selectLocation(summary);
      }
    },
    [locations, selectLocation]
  );

  const handleClearSearch = () => {
    setSearchQuery("");
    setSearchResults([]);
    setIsSearchOpen(false);
    setSelectedId(null);
    setSelectedLocation(null);
    setCameraTarget(null);
    setIsNavigating(false);
    setRouteInfo(null);
    setNavError("");
    setActivitiesExpanded(false);
  };

  const handleActivitySelect = useCallback(
    async (activity) => {
      if (!activity.locationId) return;
      const summary = locations.find((item) => item.id === activity.locationId);
      if (summary) {
        setActivitiesExpanded(false);
        await selectLocation(summary);
      }
    },
    [locations, selectLocation]
  );

  const showActivitiesBar = !isNavigating && !selectedLocation;

  const handleStartNavigation = useCallback(() => {
    if (!selectedLocation) return;
    setNavError("");
    setRouteInfo(null);
    setIsNavigating(true);
  }, [selectedLocation]);

  const handleStopNavigation = useCallback(() => {
    setIsNavigating(false);
    setRouteInfo(null);
    setNavError("");
  }, []);

  const handleRouteReady = useCallback((info) => {
    setRouteInfo(info);
    setNavError("");
  }, []);

  const handleRouteError = useCallback((message) => {
    setNavError(message);
    setRouteInfo(null);
  }, []);

  const navigationDestination =
    isNavigating && selectedLocation
      ? { latitude: selectedLocation.latitude, longitude: selectedLocation.longitude }
      : null;

  return (
    <APIProvider apiKey={process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY}>
      <div style={{ width: "100%", height: "100%", position: "relative" }}>
        <MapSearchBar
          query={searchQuery}
          results={searchResults}
          isOpen={isSearchOpen}
          loading={searchLoading}
          onQueryChange={(value) => {
            setSearchQuery(value);
            setIsSearchOpen(true);
          }}
          onSelect={selectLocation}
          onClear={handleClearSearch}
          onFocus={() => setIsSearchOpen(true)}
        />

        <GoogleMap
          style={{ width: "100%", height: "100%" }}
          defaultCenter={defaultPosition}
          defaultZoom={16}
          {...(MAP_ID ? { mapId: MAP_ID } : {})}
          styles={bruMapStyles}
          gestureHandling="greedy"
          disableDefaultUI={true}
          clickableIcons={false}
          onClick={() => setIsSearchOpen(false)}
        >
          <LocationMarkers
            locations={filteredLocations}
            selectedId={selectedId}
            onSelect={handleMarkerSelect}
            useAdvancedMarkers={Boolean(MAP_ID)}
            activityLocationIds={activityLocationIds}
          />
          {!isNavigating && <MapCamera target={cameraTarget} />}
          {navigationDestination && (
            <MapRoute
              destination={navigationDestination}
              active={isNavigating}
              onRouteReady={handleRouteReady}
              onError={handleRouteError}
            />
          )}
        </GoogleMap>

        {!isNavigating && (
          <MapCategoryChips
            activeCategory={activeCategory}
            onChange={setActiveCategory}
            raised={Boolean(selectedLocation)}
            activitiesExpanded={activitiesExpanded}
            showActivitiesBar={showActivitiesBar}
          />
        )}

        {showActivitiesBar && (
          <ActivitiesBottomSheet
            activities={activities}
            onSelectActivity={handleActivitySelect}
            onExpandedChange={setActivitiesExpanded}
          />
        )}

        {isNavigating ? (
          <NavigationPanel
            destinationName={selectedLocation?.name ?? ""}
            routeInfo={routeInfo}
            loading={!routeInfo && !navError}
            error={navError}
            onStop={handleStopNavigation}
          />
        ) : (
          <LocationBottomSheet
            location={selectedLocation}
            activities={selectedActivities}
            onClose={() => {
              setSelectedId(null);
              setSelectedLocation(null);
            }}
            onNavigate={handleStartNavigation}
          />
        )}
      </div>
    </APIProvider>
  );
}
