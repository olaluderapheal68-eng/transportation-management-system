"use client";

import { useState } from "react";
import { Alert } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/field";
import { FileField } from "@/components/ui/file-field";
import { useToast } from "@/components/ui/toast";
import { getErrorMessage } from "@/lib/api";
import {
  hasErrors,
  IMAGE_MIME_TYPES,
  MAX_IMAGE_BYTES,
  validateFile,
  validateFullName,
  validatePhone,
  validatePlate,
  validateSeats,
  type FieldErrors,
} from "@/lib/validation";
import { driverApi } from "../api";
import type { DriverProfile } from "../types";

type Errors = FieldErrors<"fullName" | "phoneNumber" | "plateNumber" | "passengerSeats" | "plateImage" | "carImage">;

const IMAGE_ACCEPT = IMAGE_MIME_TYPES.join(",");

export function ProfileForm({
  existing,
  onSaved,
}: {
  /** Present when editing; absent for first-time setup. */
  existing: DriverProfile | null;
  onSaved: () => void;
}) {
  const toast = useToast();
  const editing = Boolean(existing);

  const [fullName, setFullName] = useState(existing?.fullName ?? "");
  const [phoneNumber, setPhoneNumber] = useState(existing?.phoneNumber ?? "");
  const [plateNumber, setPlateNumber] = useState(existing?.vehicle.plateNumber ?? "");
  const [passengerSeats, setPassengerSeats] = useState(existing ? String(existing.vehicle.passengerSeats) : "");
  const [plateImage, setPlateImage] = useState<File | null>(null);
  const [carImage, setCarImage] = useState<File | null>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormError(null);

    const nextErrors: Errors = {
      fullName: validateFullName(fullName),
      phoneNumber: validatePhone(phoneNumber),
      plateNumber: validatePlate(plateNumber),
      passengerSeats: validateSeats(passengerSeats),
      plateImage: validateFile(plateImage, {
        allowed: IMAGE_MIME_TYPES,
        maxBytes: MAX_IMAGE_BYTES,
        label: "The plate photograph",
        required: !editing,
      }),
      carImage: validateFile(carImage, {
        allowed: IMAGE_MIME_TYPES,
        maxBytes: MAX_IMAGE_BYTES,
        label: "The vehicle photograph",
        required: !editing,
      }),
    };
    setErrors(nextErrors);
    if (hasErrors(nextErrors)) return;

    const formData = new FormData();
    formData.append("fullName", fullName.trim());
    formData.append("phoneNumber", phoneNumber.trim());
    formData.append("plateNumber", plateNumber.trim());
    formData.append("passengerSeats", passengerSeats.trim());
    if (plateImage) formData.append("plateImage", plateImage);
    if (carImage) formData.append("carImage", carImage);

    setSubmitting(true);

    try {
      const result = editing ? await driverApi.updateProfile(formData) : await driverApi.createProfile(formData);
      toast.success(result.message);
      setPlateImage(null);
      setCarImage(null);
      onSaved();
    } catch (error) {
      setFormError(getErrorMessage(error, "The profile could not be saved."));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-5">
      {editing ? (
        <Alert tone="warning" title="Saving restarts verification">
          Any profile or vehicle change sets your vehicle verification back to pending
          {existing?.vehicle.verificationStatus === "approved"
            ? ", so you cannot go online or publish journeys until an administrator approves you again."
            : "."}
        </Alert>
      ) : (
        <Alert tone="info">
          Add your contact number, vehicle details and two photographs. Verification starts as pending until an
          administrator reviews your documents.
        </Alert>
      )}

      {formError && <Alert tone="error">{formError}</Alert>}

      <div className="grid gap-4 sm:grid-cols-2">
        <TextField
          label="Full name"
          autoComplete="name"
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          error={errors.fullName}
        />
        <TextField
          label="Phone number"
          type="tel"
          autoComplete="tel"
          value={phoneNumber}
          onChange={(event) => setPhoneNumber(event.target.value)}
          error={errors.phoneNumber}
        />
        <TextField
          label="Vehicle plate number"
          value={plateNumber}
          onChange={(event) => setPlateNumber(event.target.value)}
          error={errors.plateNumber}
        />
        <TextField
          label="Passenger seats"
          type="number"
          min={1}
          step={1}
          inputMode="numeric"
          hint="Do not count your own seat."
          value={passengerSeats}
          onChange={(event) => setPassengerSeats(event.target.value)}
          error={errors.passengerSeats}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        {editing && existing && (
          <>
            <ExistingImage label="Current plate photograph" url={existing.vehicle.plateImageUrl} />
            <ExistingImage label="Current vehicle photograph" url={existing.vehicle.carImageUrl} />
          </>
        )}
        <FileField
          label={editing ? "Replace plate photograph" : "Plate photograph"}
          accept={IMAGE_ACCEPT}
          file={plateImage}
          onChange={setPlateImage}
          error={errors.plateImage}
          optional={editing}
          hint="JPG, PNG or WEBP, up to 5 MB."
        />
        <FileField
          label={editing ? "Replace vehicle photograph" : "Vehicle photograph"}
          accept={IMAGE_ACCEPT}
          file={carImage}
          onChange={setCarImage}
          error={errors.carImage}
          optional={editing}
          hint="JPG, PNG or WEBP, up to 5 MB."
        />
      </div>

      <div className="flex justify-end">
        <Button type="submit" loading={submitting}>
          {editing ? "Save changes" : "Save profile"}
        </Button>
      </div>
    </form>
  );
}

function ExistingImage({ label, url }: { label: string; url: string }) {
  return (
    <figure>
      <figcaption className="mb-1.5 text-sm font-semibold text-night">{label}</figcaption>
      <a href={url} target="_blank" rel="noopener noreferrer">
        <img src={url} alt={label} className="h-40 w-full rounded border border-paper-300 bg-paper-200 object-cover" />
      </a>
    </figure>
  );
}
