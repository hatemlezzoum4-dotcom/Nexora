/**
 * Tracking numbers: "NX" + 10 chars from an unambiguous alphabet
 * (no 0/O/1/I). The database generates the authoritative value
 * (`public.generate_tracking_number()`); this helper is used for
 * client-side previews only.
 */
const ALPHABET = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

export const TRACKING_PATTERN = /^NX[2-9A-HJ-NP-Z]{10}$/;

export function generateTrackingNumber(random: (n: number) => Uint8Array = defaultRandom): string {
  const bytes = random(10);
  let out = "NX";
  for (const b of bytes) out += ALPHABET[b % ALPHABET.length];
  return out;
}

function defaultRandom(n: number): Uint8Array {
  const arr = new Uint8Array(n);
  globalThis.crypto.getRandomValues(arr);
  return arr;
}

/** Algerian mobile/landline number, local (0XXXXXXXXX) or international (+213XXXXXXXXX). */
export const DZ_PHONE_PATTERN = /^(?:\+213|0)(?:[567]\d{8}|[2-4]\d{7})$/;

export function normalizePhone(value: string): string {
  return value.replace(/[\s.-]/g, "");
}
