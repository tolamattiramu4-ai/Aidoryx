import React, { useState } from "react";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from "react-leaflet";
import "leaflet/dist/leaflet.css";
import "./NearbyPlaces.css";

const GRAPH_HOPPER_KEY = import.meta.env.VITE_GRAPHHOPPER_API_KEY;

const placeKeywords = {
  hospital: "hospital",
  pharmacy: "pharmacy",
  police: "police station",
  fire_station: "fire station",
};

function MapUpdater({ center, zoom }) {
  const map = useMap();

  React.useEffect(() => {
    if (center) {
      map.setView(center, zoom || 14);
    }
  }, [center, zoom, map]);

  return null;
}

export default function NearbyPlaces() {
  const [location, setLocation] = useState("");
  const [placeType, setPlaceType] = useState("hospital");

  const [userPosition, setUserPosition] = useState([12.9716, 77.5946]);
  const [places, setPlaces] = useState([]);
  const [routeLine, setRouteLine] = useState([]);
  const [selectedPlace, setSelectedPlace] = useState(null);

  const [status, setStatus] = useState("Map ready");
  const [loading, setLoading] = useState(false);

  const [mapZoom, setMapZoom] = useState(13);

  const getLiveLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation is not supported by your browser");
      return;
    }

    setStatus("Getting your live location...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        setUserPosition([lat, lon]);
        setMapZoom(15);
        setStatus(`Live location loaded: ${lat}, ${lon}`);
      },
      (error) => {
        console.error(error);
        alert("Please allow location permission in browser");
        setStatus("Location permission denied");
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
      }
    );
  };

  const geocodeCity = async (cityName) => {
    const url = `https://graphhopper.com/api/1/geocode?q=${encodeURIComponent(
      cityName
    )}&locale=en&limit=1&key=${GRAPH_HOPPER_KEY}`;

    const res = await fetch(url);
    const data = await res.json();

    if (!data.hits || data.hits.length === 0) {
      throw new Error("Location not found");
    }

    return {
      lat: data.hits[0].point.lat,
      lon: data.hits[0].point.lng,
    };
  };

  const findNearbyPlaces = async () => {
    if (!GRAPH_HOPPER_KEY) {
      alert("GraphHopper API key missing. Add VITE_GRAPHHOPPER_API_KEY in frontend/.env");
      return;
    }

    if (!location.trim()) {
      alert("Enter city or area name, example: Mysuru");
      return;
    }

    try {
      setLoading(true);
      setPlaces([]);
      setRouteLine([]);
      setSelectedPlace(null);
      setStatus("Searching nearby places...");

      const city = await geocodeCity(location);
      setUserPosition([city.lat, city.lon]);
      setMapZoom(13);

      const keyword = placeKeywords[placeType] || "hospital";

      const overpassQuery = `
        [out:json][timeout:25];
        (
          node["amenity"="${placeType}"](around:5000,${city.lat},${city.lon});
          way["amenity"="${placeType}"](around:5000,${city.lat},${city.lon});
          relation["amenity"="${placeType}"](around:5000,${city.lat},${city.lon});
          node["name"~"${keyword}",i](around:5000,${city.lat},${city.lon});
        );
        out center 20;
      `;

      const overpassRes = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        body: overpassQuery,
      });

      const overpassData = await overpassRes.json();

      const formattedPlaces = overpassData.elements
        .map((item) => {
          const lat = item.lat || item.center?.lat;
          const lon = item.lon || item.center?.lon;

          if (!lat || !lon) return null;

          return {
            id: item.id,
            name: item.tags?.name || `${keyword} near ${location}`,
            lat,
            lon,
            address:
              item.tags?.["addr:full"] ||
              item.tags?.["addr:street"] ||
              item.tags?.["addr:city"] ||
              "Address not available",
          };
        })
        .filter(Boolean);

      if (formattedPlaces.length === 0) {
        setStatus("No nearby places found. Try another place type or city.");
      } else {
        setStatus(`${formattedPlaces.length} nearby places found`);
      }

      setPlaces(formattedPlaces);
    } catch (error) {
      console.error(error);
      alert("Nearby places search failed. Check API key or internet.");
      setStatus("Search failed");
    } finally {
      setLoading(false);
    }
  };

  const getRouteToPlace = async (place) => {
    if (!GRAPH_HOPPER_KEY) {
      alert("GraphHopper API key missing");
      return;
    }

    try {
      setSelectedPlace(place);
      setStatus("Getting route...");

      const url = `https://graphhopper.com/api/1/route?point=${userPosition[0]},${userPosition[1]}&point=${place.lat},${place.lon}&vehicle=car&locale=en&points_encoded=false&key=${GRAPH_HOPPER_KEY}`;

      const res = await fetch(url);
      const data = await res.json();

      if (!data.paths || data.paths.length === 0) {
        throw new Error("Route not found");
      }

      const coordinates = data.paths[0].points.coordinates.map((coord) => [
        coord[1],
        coord[0],
      ]);

      const distanceKm = (data.paths[0].distance / 1000).toFixed(2);
      const timeMin = Math.round(data.paths[0].time / 60000);

      setRouteLine(coordinates);
      setStatus(`Route ready: ${distanceKm} km, approx ${timeMin} minutes`);
      setMapZoom(13);
    } catch (error) {
      console.error(error);
      alert("Route failed. Check GraphHopper API key.");
      setStatus("Route failed");
    }
  };

  return (
    <div className="nearby-page">
      
      
      
      <h1>Nearby Places</h1>


      <p>
        Find nearby hospitals, pharmacies, police stations, fire stations, and view live map with route.
      </p>

      <div className="nearby-controls">
        <input
          type="text"
          placeholder="Example: Bengaluru, Tumakuru, Mysuru"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
        />

        <select value={placeType} onChange={(e) => setPlaceType(e.target.value)}>
          <option value="hospital">Hospital</option>
          <option value="pharmacy">Pharmacy</option>
          <option value="police">Police Station</option>
          <option value="fire_station">Fire Station</option>
        </select>

        <button onClick={findNearbyPlaces}>
          {loading ? "Searching..." : "Find Nearby Places"}
        </button>

        <button onClick={getLiveLocation}>Get Live Location</button>
      </div>
      
      <div className="status-box">
        <b>Status:</b> {status}
        <br />
        <b>Your Location:</b> {userPosition[0]}, {userPosition[1]}
      </div>

      <div className="map-box">
        <MapContainer
          center={userPosition}
          zoom={13}
          scrollWheelZoom={true}
          className="leaflet-map"
        >
          <MapUpdater center={userPosition} zoom={mapZoom} />

          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />

          <Marker position={userPosition}>
            <Popup>Your current/search location</Popup>
          </Marker>

          {places.map((place) => (
            <Marker key={place.id} position={[place.lat, place.lon]}>
              <Popup>
                <b>{place.name}</b>
                <br />
                {place.address}
                <br />
                <button onClick={() => getRouteToPlace(place)}>
                  Get Route
                </button>
              </Popup>
            </Marker>
          ))}

          {routeLine.length > 0 && <Polyline positions={routeLine} />}

          {selectedPlace && (
            <Marker position={[selectedPlace.lat, selectedPlace.lon]}>
              <Popup>
                <b>Destination:</b> {selectedPlace.name}
              </Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      <div className="places-list">
        {places.map((place) => (
          <div className="place-card" key={place.id}>
            <h3>{place.name}</h3>
            <p>{place.address}</p>
            <p>
              Lat: {place.lat}, Lon: {place.lon}
            </p>
            <button onClick={() => getRouteToPlace(place)}>Show Route on Map</button>
          </div>
        ))}
      </div>
    </div>
  );
}