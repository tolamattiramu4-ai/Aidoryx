const HEIGIT_API_KEY = import.meta.env.VITE_HEIGIT_API_KEY;

const ORS_BASE_URL = "https://api.openrouteservice.org";

export async function searchPlaceWithHeiGIT(searchText) {
  const url = `https://nominatim.openstreetmap.org/search?format=geojson&q=${encodeURIComponent(
    searchText
  )}&countrycodes=in&limit=5`;

  const response = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Place search error: ${response.status} ${errorText}`);
  }

  return await response.json();
}

export async function getRouteFromHeiGIT(startLng, startLat, endLng, endLat) {
  if (!HEIGIT_API_KEY) {
    throw new Error("Missing VITE_HEIGIT_API_KEY in frontend/.env file");
  }

  const url = `${ORS_BASE_URL}/v2/directions/driving-car/geojson`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: HEIGIT_API_KEY,
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      coordinates: [
        [Number(startLng), Number(startLat)],
        [Number(endLng), Number(endLat)],
      ],
    }),
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(`Route error: ${response.status} ${errorText}`);
  }

  return await response.json();
}