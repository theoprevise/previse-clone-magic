// US-only phone rules shared by every lead form. The lead-delivery backend
// repeats the same check so out-of-country numbers are refused server-side too.

// North American Numbering Plan area codes that are NOT in the United States
// (Canada and Caribbean countries). US territories (PR, USVI, Guam, etc.) are allowed.
export const NON_US_AREA_CODES = new Set([
  // Canada
  "204","226","236","249","250","257","263","289","306","343","354","365","367","368","382","387",
  "403","416","418","428","431","437","438","450","460","468","474","506","514","519","548","579",
  "581","584","587","600","604","613","622","639","647","672","683","705","709","742","753","778",
  "780","782","807","819","825","867","873","879","902","905","942",
  // Caribbean / Atlantic countries
  "242","246","264","268","284","345","441","473","649","658","664","721","758","767","784",
  "809","829","849","868","869","876",
]);

export const US_PHONE_ERROR = "Please enter a valid 10-digit US phone number";

/** Returns the number as +1XXXXXXXXXX when it is a valid US number, otherwise null. */
export function normalizeUSPhone(input: string): string | null {
  const raw = (input ?? "").trim();
  // An explicit international prefix other than +1 / 001 is never a US number.
  if (/^\+(?!1)/.test(raw) || /^00(?!1)/.test(raw)) return null;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 13 && digits.startsWith("001")) digits = digits.slice(2);
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length !== 10) return null;
  const area = digits.slice(0, 3);
  const exchange = digits.slice(3, 6);
  if (!/^[2-9]/.test(area) || !/^[2-9]/.test(exchange)) return null;
  if (area[1] === "1" && area[2] === "1") return null; // N11 service codes
  if (exchange[1] === "1" && exchange[2] === "1") return null;
  if (NON_US_AREA_CODES.has(area)) return null;
  if (/^(\d)\1{9}$/.test(digits)) return null; // 222-222-2222 etc.
  return `+1${digits}`;
}

export function isValidUSPhone(input: string): boolean {
  return normalizeUSPhone(input) !== null;
}

/**
 * Formats as the visitor types: (717) 819-5196. Anything that cannot be a US
 * number (foreign prefix, too many digits) is left as typed so validation
 * rejects it instead of silently trimming it into a US-looking number.
 */
export function formatUSPhoneInput(input: string): string {
  const raw = (input ?? "").slice(0, 20);
  if (/^\s*(\+(?!1)|00)/.test(raw)) return raw;
  let digits = raw.replace(/\D/g, "");
  if (digits.length === 11 && digits.startsWith("1")) digits = digits.slice(1);
  if (digits.length > 10) return raw;
  if (digits.length === 0) return "";
  if (digits.length < 4) return `(${digits}`;
  if (digits.length < 7) return `(${digits.slice(0, 3)}) ${digits.slice(3)}`;
  return `(${digits.slice(0, 3)}) ${digits.slice(3, 6)}-${digits.slice(6)}`;
}
