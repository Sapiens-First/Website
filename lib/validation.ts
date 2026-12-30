const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function isStructuredField(value: unknown): boolean {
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

export const minPasswordLength = 10;
export const maxPasswordLength = 100;

function passwordLength(password: string) {
  return [...password].length;
}

export function readPassword(value: unknown): string | null {
  if (isStructuredField(value) || typeof value !== "string") return null;
  if (value !== value.trim()) return null;
  const length = passwordLength(value);
  if (length < minPasswordLength || length > maxPasswordLength) return null;
  return value;
}

export function passwordHint(password: string) {
  const length = passwordLength(password);
  if (length < minPasswordLength)
    return `Use at least ${minPasswordLength} characters.`;
  if (length > maxPasswordLength)
    return `Use at most ${maxPasswordLength} characters.`;
  if (password !== password.trim())
    return "Remove spaces from the start or end.";
  const varied =
    /[a-z]/.test(password) && /[A-Z]/.test(password) && /\d/.test(password);
  return varied
    ? "This password is long enough."
    : "Add upper and lower case letters and a number to make it stronger.";
}

export async function passesBotCheck() {
  if (process.env.VERCEL_ENV !== "production") return true;
  try {
    const { checkBotId } = await import("botid/server");
    const result = await checkBotId({
      advancedOptions: { checkLevel: "basic" },
    });
    return !result.isBot;
  } catch {
    console.error("Bot check failed");
    return false;
  }
}
