
const { getSupabaseAdmin } = require("../../config/supabase");
const { calculateRoute } = require("./routing.service");

function createError(message, statusCode) {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
}

function isValidCoordinate(coordinate) {
  return (
    Array.isArray(coordinate) &&
    coordinate.length === 2 &&
    coordinate.every(
      (value) => typeof value === "number" && Number.isFinite(value)
    ) &&
    coordinate[0] >= -180 &&
    coordinate[0] <= 180 &&
    coordinate[1] >= -90 &&
    coordinate[1] <= 90
  );
}

async function publishJourney(driverId, journeyData) {
  const supabase = getSupabaseAdmin();

  const {
    origin,
    destination,
    originName,
    destinationName,
    seatsOffered,
    fareAmount,
    departureTime,
  } = journeyData;

  // Validate required journey information
  if (
    !originName?.trim() ||
    !destinationName?.trim() ||
    !isValidCoordinate(origin) ||
    !isValidCoordinate(destination)
  ) {
    throw createError(
      "Valid origin, destination and location names are required.",
      400
    );
  }

  if (
    origin[0] === destination[0] &&
    origin[1] === destination[1]
  ) {
    throw createError(
      "Origin and destination cannot be the same.",
      400
    );
  }

  const seats = Number(seatsOffered);
  const fare = Number(fareAmount);
  const departure = new Date(departureTime);

  if (!Number.isInteger(seats) || seats < 1) {
    throw createError(
      "Seats offered must be a positive whole number.",
      400
    );
  }

  if (!Number.isFinite(fare) || fare <= 0) {
    throw createError(
      "Journey fare must be greater than zero.",
      400
    );
  }

  if (
    !departureTime ||
    Number.isNaN(departure.getTime()) ||
    departure.getTime() <= Date.now()
  ) {
    throw createError(
      "Departure time must be a valid future date.",
      400
    );
  }

  // Verify driver profile
  const { data: profile, error: profileError } = await supabase
    .from("driver_profiles")
    .select("id")
    .eq("id", driverId)
    .maybeSingle();

  if (profileError) throw profileError;

  if (!profile) {
    throw createError(
      "Complete your driver profile before publishing a journey.",
      403
    );
  }

  // Verify vehicle approval and passenger capacity
  const { data: vehicle, error: vehicleError } = await supabase
    .from("driver_vehicles")
    .select("passenger_seats, verification_status")
    .eq("driver_id", driverId)
    .maybeSingle();

  if (vehicleError) throw vehicleError;

  if (!vehicle) {
    throw createError(
      "Vehicle information not found. Complete your driver profile first.",
      403
    );
  }

  if (vehicle.verification_status !== "approved") {
    throw createError(
      "Your vehicle must be approved before publishing a journey.",
      403
    );
  }

  if (seats > vehicle.passenger_seats) {
    throw createError(
      `You can offer a maximum of ${vehicle.passenger_seats} passenger seats.`,
      400
    );
  }

  // Calculate route using OpenRouteService
  const route = await calculateRoute([origin, destination]);

  const coordinates = route.geometry.coordinates;

  if (
    route.geometry.type !== "LineString" ||
    !Array.isArray(coordinates) ||
    coordinates.length < 2
  ) {
    throw createError(
      "The calculated route geometry is invalid.",
      502
    );
  }

  // Convert coordinates into PostGIS EWKT format
  const originPoint =
    `SRID=4326;POINT(${origin[0]} ${origin[1]})`;

  const destinationPoint =
    `SRID=4326;POINT(${destination[0]} ${destination[1]})`;

  const lineCoordinates = coordinates
    .map(([longitude, latitude]) => `${longitude} ${latitude}`)
    .join(", ");

  const routeGeometry =
    `SRID=4326;LINESTRING(${lineCoordinates})`;

  // Save published journey
  const { data: journey, error: insertError } = await supabase
    .from("driver_routes")
    .insert({
      driver_id: driverId,
      origin_name: originName.trim(),
      destination_name: destinationName.trim(),
      origin_point: originPoint,
      destination_point: destinationPoint,
      route_geometry: routeGeometry,
      distance_meters: route.distanceMeters,
      duration_seconds: route.durationSeconds,
      seats_offered: seats,
      seats_available: seats,
      fare_amount: fare,
      currency: "NGN",
      departure_time: departure.toISOString(),
      status: "published",
    })
    .select(`
      id,
      driver_id,
      origin_name,
      destination_name,
      distance_meters,
      duration_seconds,
      seats_offered,
      seats_available,
      fare_amount,
      currency,
      departure_time,
      status,
      created_at
    `)
    .single();

  if (insertError) throw insertError;

  return journey;
}

module.exports = {
  publishJourney,
};
