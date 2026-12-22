/**
 * Client-side validation. The backend turns many validation failures into a
 * generic 500, so each rule here mirrors a backend rule to give people a
 * precise message before the request is sent.
 */

export type FieldErrors<T extends string> = Partial<Record<T, string>>;

export const IMAGE_MIME_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const DOCUMENT_MIME_TYPES = ["application/pdf", ...IMAGE_MIME_TYPES];

export const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_PATTERN = /^\+?[0-9][0-9\s-]{6,19}$/;

export function validateEmail(value: string): string | undefined {
  if (!value.trim()) return "Enter your email address.";
  if (!EMAIL_PATTERN.test(value.trim())) return "Enter a valid email address.";
  return undefined;
}

export function validatePassword(value: string): string | undefined {
  if (!value) return "Enter a password.";
  if (value.length < 8) return "Password must contain at least 8 characters.";
  return undefined;
}

export function validateConfirmPassword(password: string, confirm: string): string | undefined {
  if (!confirm) return "Confirm your password.";
  if (password !== confirm) return "The two passwords do not match.";
  return undefined;
}

export function validateFullName(value: string): string | undefined {
  if (!value.trim()) return "Enter your full name.";
  if (value.trim().length < 2) return "Enter your full name.";
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  if (!value.trim()) return "Enter your phone number.";
  if (!PHONE_PATTERN.test(value.trim())) return "Enter a valid phone number, for example +234 800 000 0000.";
  return undefined;
}

export function validatePlate(value: string): string | undefined {
  if (!value.trim()) return "Enter the vehicle plate number.";
  if (value.trim().length > 20) return "Plate number is too long.";
  return undefined;
}

export function validateSeats(value: string, max?: number): string | undefined {
  if (!value.trim()) return "Enter the number of passenger seats.";
  const seats = Number(value);
  if (!Number.isInteger(seats) || seats < 1) return "Seats must be a whole number of at least 1.";
  if (max !== undefined && seats > max) return `You can offer at most ${max} passenger ${max === 1 ? "seat" : "seats"}.`;
  return undefined;
}

export function validateFile(
  file: File | null | undefined,
  options: { allowed: string[]; maxBytes: number; label: string; required: boolean },
): string | undefined {
  if (!file) return options.required ? `Choose a file for ${options.label}.` : undefined;

  if (!options.allowed.includes(file.type)) {
    const kinds = options.allowed.includes("application/pdf")
      ? "PDF, JPG, PNG or WEBP"
      : "JPG, PNG or WEBP";
    return `${options.label} must be a ${kinds} file.`;
  }

  if (file.size > options.maxBytes) {
    return `${options.label} must be ${Math.round(options.maxBytes / (1024 * 1024))} MB or smaller.`;
  }

  return undefined;
}

export function hasErrors(errors: Record<string, string | undefined>): boolean {
  return Object.values(errors).some(Boolean);
}
