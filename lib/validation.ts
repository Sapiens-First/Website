const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isStructuredField(value: unknown): boolean {
  return Array.isArray(value) || (typeof value === "object" && value !== null);
}

export function readEmail(value: unknown): string | null {
  if (isStructuredField(value) || typeof value !== "string") return null;
  const email = value.trim();
  return email.length <= 254 && emailPattern.test(email) ? email : null;
}

const hiddenChars = /[\u0000\u200B-\u200D\uFEFF\u202A-\u202E\u2066-\u2069]/g;

export function readText(value: unknown, max: number): string | null {
  if (isStructuredField(value)) return null;
  if (value === null || value === undefined) return "";
  if (typeof value !== "string") return null;
  const text = value.replace(hiddenChars, "").trim();
  return text.length <= max ? text : null;
}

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
