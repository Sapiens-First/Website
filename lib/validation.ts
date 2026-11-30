// Shared input checks for Server Actions. Form values arrive as
// FormDataEntryValue | null (or anything, from a direct action call), so
// every reader accepts `unknown` and returns null when the value is unusable.

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Arrays, objects, and files are not text fields. */
export function isStructuredField(value: unknown): boolean {
  return Array.isArray(value) || (typeof value === "object" && value !== null);
}

/** A trimmed email address of at most 254 characters, or null. */
export function readEmail(value: unknown): string | null {
  if (isStructuredField(value) || typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= 254 && emailPattern.test(email) ? email : null;
}

/**
 * Optional free text, trimmed. Missing values become "". Returns null when
 * the value isn't a string or is longer than `max` characters.
 */
/** NUL, zero-width characters, and bidi overrides. Stripped before the length check. */
const hiddenChars = /[\u0000\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g;

export function readText(value: unknown, max: number): string | null {
  if (isStructuredField(value)) return null;
  if (value === null || value === undefined) return "";
  if (typeof value !== "string") return null;
  const text = value.replace(hiddenChars, "").trim();
  return text.length <= max ? text : null;
}

/** Log a failed Supabase call without personal data (codes only). */
export function logDatabaseError(
  context: string,
  error: { code?: string; message?: string } | null,
) {
  if (error)
    console.error(`${context} failed`, {
      code: error.code,
      message: error.message,
    });
}
