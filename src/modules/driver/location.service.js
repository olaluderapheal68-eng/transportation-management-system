
const { getSupabaseAdmin } = require("../../config/supabase");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// A location is considered stale after 120 seconds.
const LOCATION_STALE_AFTER_SECONDS = 120;


// Update the authenticated driver's location
exports.updateDriverLocation = async ({
  driverId,
  latitude,
  longitude,
}) => {
  const supabase = getSupabaseAdmin();

  // Validate coordinates
  if (
    typeof latitude !== "number" ||
    typeof longitude !== "number" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw createError("Valid latitude and longitude are required.");
  }

  const now = new Date().toISOString();

  // Update only when the driver is still online.
  const { data, error } = await supabase
    .from("driver_locations")
    .update({
      latitude,
      longitude,
      location_updated_at: now,
      updated_at: now,
    })
    .eq("driver_id", driverId)
    .eq("availability_status", "online")
    .select("latitude, longitude, location_updated_at")
    .maybeSingle();

  if (error) throw error;

  // If no row was updated, determine why.
  if (!data) {
    const {
      data: existingLocation,
      error: lookupError,
    } = await supabase
      .from("driver_locations")
      .select("id")
      .eq("driver_id", driverId)
      .maybeSingle();

    if (lookupError) throw lookupError;

    if (!existingLocation) {
      throw createError(
        "Driver location profile not found. Initialize availability first.",
        404
      );
    }

    throw createError(
      "You must be online to update your location.",
      403
    );
  }

  return {
    message: "Driver location updated successfully.",
    location: {
      latitude: data.latitude,
      longitude: data.longitude,
      updatedAt: data.location_updated_at,
    },
  };
};


// Set the authenticated driver's availability
exports.setDriverAvailability = async ({ driverId, status }) => {
  const supabase = getSupabaseAdmin();

  if (!["online", "offline"].includes(status)) {
    throw createError("Status must be online or offline.");
  }

  if (status === "online") {
    const { data: vehicle, error: vehicleError } = await supabase
      .from("driver_vehicles")
      .select("verification_status")
      .eq("driver_id", driverId)
      .maybeSingle();

    if (vehicleError) throw vehicleError;

    if (!vehicle || vehicle.verification_status !== "approved") {
      throw createError(
        "Your vehicle must be approved before you can go online.",
        403
      );
    }
  }

  const now = new Date().toISOString();

  const updateData = {
    driver_id: driverId,
    availability_status: status,
    updated_at: now,
  };

  if (status === "offline") {
    updateData.latitude = null;
    updateData.longitude = null;
    updateData.location_updated_at = null;
  }

  const { data, error } = await supabase
    .from("driver_locations")
    .upsert(updateData, { onConflict: "driver_id" })
    .select()
    .single();

  if (error) throw error;

  return {
    message: `You are now ${status}.`,
    availability: data.availability_status,
  };
};


// Retrieve the authenticated driver's current location
exports.getDriverLocation = async ({ driverId }) => {
  const supabase = getSupabaseAdmin();

  const { data, error } = await supabase
    .from("driver_locations")
    .select(
      "latitude, longitude, availability_status, location_updated_at"
    )
    .eq("driver_id", driverId)
    .maybeSingle();

  if (error) throw error;

  if (!data) {
    throw createError(
      "Driver location profile not found. Initialize availability first.",
      404
    );
  }

  const hasLocation =
    data.latitude !== null && data.longitude !== null;

  const updatedAtMs = data.location_updated_at
    ? Date.parse(data.location_updated_at)
    : NaN;

  let freshness = "unavailable";
  let ageSeconds = null;

  if (hasLocation && Number.isFinite(updatedAtMs)) {
    ageSeconds = Math.max(
      0,
      Math.floor((Date.now() - updatedAtMs) / 1000)
    );

    freshness =
      ageSeconds <= LOCATION_STALE_AFTER_SECONDS
        ? "fresh"
        : "stale";
  }

  return {
    message: "Driver location retrieved successfully.",
    location: {
      latitude: data.latitude,
      longitude: data.longitude,
      availability: data.availability_status,
      updatedAt: data.location_updated_at,
      freshness,
      ageSeconds,
      staleAfterSeconds: LOCATION_STALE_AFTER_SECONDS,
    },
  };
};
