import { useEffect, useState } from "react";
import { MapContainer, TileLayer, Marker, Popup, Circle } from "react-leaflet";
import L from "leaflet";

const userIcon = new L.Icon({
  iconUrl: "https://cdn-icons-png.flaticon.com/512/684/684908.png",
  iconSize: [35, 35],
});

export default function OpenStreetMapPage() {
  const [position, setPosition] = useState([12.9716, 77.5946]); // Bengaluru default
  const [locationStatus, setLocationStatus] = useState(() => {
    if (!navigator.geolocation) {
      return "Geolocation is not supported by this browser.";
    }
    return "Getting your location...";
  });

  useEffect(() => {
    if (!navigator.geolocation) {
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lng = pos.coords.longitude;
        setPosition([lat, lng]);
        setLocationStatus("Your live location loaded successfully.");
      },
      () => {
        setLocationStatus("Location permission denied. Showing Bengaluru default location.");
      }
    );
  }, []);

  return (
    <div style={{ padding: "20px" }}>
      <h1>OpenStreetMap + Leaflet</h1>
      <p>{locationStatus}</p>

      <div
        style={{
          height: "500px",
          width: "100%",
          borderRadius: "15px",
          overflow: "hidden",
          border: "2px solid #ddd",
        }}
      >
        <MapContainer
          center={position}
          zoom={14}
          style={{ height: "100%", width: "100%" }}
        >
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={position} icon={userIcon}>
            <Popup>
              You are here <br />
              Lat: {position[0]} <br />
              Lng: {position[1]}
            </Popup>
          </Marker>

          <Circle
            center={position}
            radius={500}
          />
        </MapContainer>
      </div>
    </div>
  );
}