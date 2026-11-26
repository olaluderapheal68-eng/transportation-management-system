
const { getSupabaseAdmin } = require("../../config/supabase");
const locationService = require("./location.service");

const createError = (message, statusCode = 400) => {
  const error = new Error(message);
  error.statusCode = statusCode;
  return error;
};

// Update the authenticated driver's location
exports.updateDriverLocation = async ({
  driverId,
  latitude,
  longitude,
}) => {
  const supabase = getSupabaseAdmin();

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

  const { data: existingLocation, error: fetchError } = await supabase
    .from("driver_locations")
    .select("id, availability_status")
    .eq("driver_id", driverId)
    .maybeSingle();

  if (fetchError) throw fetchError;

  if (!existingLocation) {
    throw createError(
      "Driver location profile not found. Initialize availability first.",
      404
    );
  }

  if (existingLocation.availability_status !== "online") {
    throw createError(
      "You must be online to update your location.",
      403
    );
  }

  const now = new Date().toISOString();

  const { data, error } = await supabase
    .from("driver_locations")
    .update({
      latitude,
      longitude,
      location_updated_at: now,
      updated_at: now,
    })
    .eq("driver_id", driverId)
    .select()
    .single();

  if (error) throw error;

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