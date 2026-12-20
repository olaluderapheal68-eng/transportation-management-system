
const ORS_BASE_URL = process.env.ORS_BASE_URL;
const ORS_API_KEY = process.env.ORS_API_KEY;

async function calculateRoute(coordinates) {
  if (!ORS_API_KEY || !ORS_BASE_URL) {
    const error = new Error("ORS configuration is missing on the server.");
    error.statusCode = 500;
    throw error;
  }

  const response = await fetch(
    `${ORS_BASE_URL.replace(/\/+$/, "")}/v2/directions/driving-car/geojson`,
    {
      method: "POST",
      headers: {
        Authorization: ORS_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        coordinates,
        instructions: false,
      }),
      signal: AbortSignal.timeout(15000),
    }
  );

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    const error = new Error(
      data.error?.message || "Route calculation failed."
    );

    error.statusCode =
      response.status === 429 ? 429 :
      response.status === 404 ? 422 :
      response.status >= 500 ? 502 :
      response.status;

    throw error;
  }

  const feature = data.features?.[0];
  const summary = feature?.properties?.summary;

  if (!feature || !summary || !feature.geometry) {
    const error = new Error("ORS returned an incomplete route response.");
    error.statusCode = 502;
    throw error;
  }

  return {
    distanceMeters: summary.distance,
    distanceKm: Number((summary.distance / 1000).toFixed(2)),
    durationSeconds: summary.duration,
    durationMinutes: Number((summary.duration / 60).toFixed(2)),
    geometry: feature.geometry,
  };
}

module.exports = { calculateRoute };
