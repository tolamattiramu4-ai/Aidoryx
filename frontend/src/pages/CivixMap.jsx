import { useEffect, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  Circle,
  useMap,
} from "react-leaflet";

import L from "leaflet";
import "leaflet/dist/leaflet.css";

import {
  getRouteFromHeiGIT,
  searchPlaceWithHeiGIT,
} from "../services/heigitService";

const defaultPosition = [12.9716, 77.5946];

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
  popupAnchor: [0, -30],
});

const destinationIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/149/149060.png",
  iconSize: [35, 35],
  iconAnchor: [17, 35],
  popupAnchor: [0, -30],
});

function RecenterMap({ position }) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 14);
    }
  }, [position, map]);

  return null;
}

function CivixMap() {
  const [userPosition, setUserPosition] = useState(defaultPosition);
  const [destination, setDestination] = useState(null);
  const [destinationName, setDestinationName] = useState("");
  const [searchText, setSearchText] = useState("");
  const [routePoints, setRoutePoints] = useState([]);
  const [distanceKm, setDistanceKm] = useState(null);
  const [durationMin, setDurationMin] = useState(null);
  const [status, setStatus] = useState("Getting your live location...");
  const [loading, setLoading] = useState(false);

  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      // Geolocation not available
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lng = position.coords.longitude;

        setUserPosition([lat, lng]);
        setStatus("Live location loaded successfully.");
      },
      (error) => {
        console.error(error);
        setStatus(
          "Location permission denied. Showing Bengaluru default location."
        );
        setUserPosition(defaultPosition);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  useEffect(() => {
    getLiveLocation();
  }, []);

  const handleSearchPlace = async () => {
    if (!searchText.trim()) {
      alert("Please enter a destination. Example: hospital near Bengaluru");
      return;
    }

    try {
      setLoading(true);
      setStatus("Searching destination...");

      const data = await searchPlaceWithHeiGIT(searchText);

      if (!data || !data.features || data.features.length === 0) {
        setStatus("No place found. Try another search.");
        return;
      }

      const firstPlace = data.features[0];

      if (
        !firstPlace.geometry ||
        !firstPlace.geometry.coordinates ||
        firstPlace.geometry.coordinates.length < 2
      ) {
        setStatus("Invalid location data received.");
        return;
      }

      const [lng, lat] = firstPlace.geometry.coordinates;

      setDestination([lat, lng]);

      setDestinationName(
        firstPlace.properties?.display_name ||
          firstPlace.properties?.name ||
          firstPlace.properties?.label ||
          searchText
      );

      setRoutePoints([]);
      setDistanceKm(null);
      setDurationMin(null);
      setStatus("Destination found. Now click Get Route.");
    } catch (error) {
      console.error(error);
      setStatus(
        "Search failed. Check your heigitService.js file or internet connection."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleGetRoute = async () => {
    if (!destination) {
      alert("Please search destination first.");
      return;
    }

    try {
      setLoading(true);
      setStatus("Getting route from HeiGIT...");

      const [startLat, startLng] = userPosition;
      const [endLat, endLng] = destination;

      const data = await getRouteFromHeiGIT(
        startLng,
        startLat,
        endLng,
        endLat
      );

      if (!data || !data.features || data.features.length === 0) {
        setStatus("No route found.");
        return;
      }

      const route = data.features[0];

      if (
        !route.geometry ||
        !route.geometry.coordinates ||
        route.geometry.coordinates.length === 0
      ) {
        setStatus("Invalid route data received.");
        return;
      }

      const coordinates = route.geometry.coordinates;
      const leafletRoutePoints = coordinates.map(([lng, lat]) => [lat, lng]);

      const summary = route.properties?.summary;

      if (summary) {
        const distanceInKm = summary.distance / 1000;
        const durationInMin = summary.duration / 60;

        setDistanceKm(distanceInKm.toFixed(2));
        setDurationMin(durationInMin.toFixed(1));
      }

      setRoutePoints(leafletRoutePoints);
      setStatus("Route loaded successfully.");
    } catch (error) {
      console.error(error);
      setStatus("Route failed. Check HeiGIT API key, quota, or destination.");
    } finally {
      setLoading(false);
    }
  };

  const openGoogleMapsNavigation = () => {
    if (!destination) {
      alert("Please search destination first.");
      return;
    }

    const [startLat, startLng] = userPosition;
    const [endLat, endLng] = destination;

    const url = `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${endLat},${endLng}&travelmode=driving`;

    window.open(url, "_blank");
  };

  const sendWhatsAppLocation = () => {
    const [lat, lng] = userPosition;

    const message = `Emergency! I need help. My live location is: https://www.google.com/maps?q=${lat},${lng}`;

    const whatsappUrl = `https://wa.me/?text=${encodeURIComponent(message)}`;

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <h1 style={styles.title}>CivixAI Live Map</h1>
        <p style={styles.subtitle}>
          OpenStreetMap + Leaflet for map, browser GPS for live location, and
          HeiGIT for route/distance.
        </p>
      </div>

      <div style={styles.controls}>
        <input
          type="text"
          placeholder="Search destination, example: hospital Bengaluru / police station Mysuru"
          value={searchText}
          onChange={(e) => setSearchText(e.target.value)}
          style={styles.input}
        />

        <button
          type="button"
          onClick={handleSearchPlace}
          style={styles.button}
          disabled={loading}
        >
          {loading ? "Loading..." : "Search Place"}
        </button>

        <button
          type="button"
          onClick={handleGetRoute}
          style={styles.routeButton}
          disabled={loading}
        >
          Get Route
        </button>

        <button
          type="button"
          onClick={getLiveLocation}
          style={styles.locationButton}
        >
          Refresh Location
        </button>

        <button
          type="button"
          onClick={sendWhatsAppLocation}
          style={styles.emergencyButton}
        >
          Send Location
        </button>
      </div>

      <div style={styles.infoBox}>
        <p>
          <strong>Status:</strong> {status}
        </p>

        <p>
          <strong>Your Location:</strong> {userPosition[0]}, {userPosition[1]}
        </p>

        {destination && (
          <p>
            <strong>Destination:</strong> {destinationName}
          </p>
        )}

        {distanceKm && durationMin && (
          <p>
            <strong>Distance:</strong> {distanceKm} km |{" "}
            <strong>Time:</strong> {durationMin} minutes
          </p>
        )}

        {destination && (
          <button
            type="button"
            onClick={openGoogleMapsNavigation}
            style={styles.navigationButton}
          >
            Open Navigation
          </button>
        )}
      </div>

      <div style={styles.mapWrapper}>
        <MapContainer
          center={userPosition}
          zoom={14}
          scrollWheelZoom={true}
          style={{ height: "100%", width: "100%" }}
        >
          <RecenterMap position={userPosition} />

          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={userPosition} icon={userIcon}>
            <Popup>
              <strong>You are here</strong>
              <br />
              Latitude: {userPosition[0]}
              <br />
              Longitude: {userPosition[1]}
            </Popup>
          </Marker>

          <Circle center={userPosition} radius={500} />

          {destination && (
            <Marker position={destination} icon={destinationIcon}>
              <Popup>
                <strong>{destinationName}</strong>
                <br />
                Latitude: {destination[0]}
                <br />
                Longitude: {destination[1]}
              </Popup>
            </Marker>
          )}

          {routePoints.length > 0 && (
            <Polyline positions={routePoints} weight={5} />
          )}
        </MapContainer>
      </div>
    </div>
  );
}

const styles = {
  page: {
    padding: "20px",
    fontFamily: "Arial, sans-serif",
    background: "#f4f7fb",
    minHeight: "100vh",
  },
  header: {
    marginBottom: "20px",
  },
  title: {
    margin: 0,
    fontSize: "32px",
    color: "#111827",
  },
  subtitle: {
    marginTop: "8px",
    color: "#4b5563",
  },
  controls: {
    display: "flex",
    gap: "10px",
    flexWrap: "wrap",
    marginBottom: "15px",
  },
  input: {
    flex: "1",
    minWidth: "260px",
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid #d1d5db",
    fontSize: "15px",
  },
  button: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#2563eb",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  routeButton: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#16a34a",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  locationButton: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#7c3aed",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  emergencyButton: {
    padding: "12px 18px",
    border: "none",
    borderRadius: "10px",
    background: "#dc2626",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  navigationButton: {
    marginTop: "5px",
    padding: "10px 15px",
    border: "none",
    borderRadius: "8px",
    background: "#111827",
    color: "white",
    cursor: "pointer",
    fontWeight: "bold",
  },
  infoBox: {
    background: "white",
    padding: "15px",
    borderRadius: "15px",
    marginBottom: "15px",
    boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  },
  mapWrapper: {
    height: "550px",
    width: "100%",
    borderRadius: "20px",
    overflow: "hidden",
    border: "2px solid #e5e7eb",
    boxShadow: "0 8px 20px rgba(0,0,0,0.12)",
  },
};

export default CivixMap;