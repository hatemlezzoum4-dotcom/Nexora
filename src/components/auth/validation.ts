import { DZ_PHONE_PATTERN, normalizePhone } from "@/lib/domain/tracking";

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export type AuthErrors = {
  required: string;
  email: string;
  phone: string;
  passwordLength: string;
  passwordMatch: string;
  terms: string;
};

export function validateEmail(v: string, e: AuthErrors) {
  if (!v.trim()) return e.required;
  return EMAIL_PATTERN.test(v.trim()) ? undefined : e.email;
}

export function validatePhone(v: string, e: AuthErrors) {
  if (!v.trim()) return e.required;
  return DZ_PHONE_PATTERN.test(normalizePhone(v)) ? undefined : e.phone;
}

export function validatePassword(v: string, e: AuthErrors) {
  if (!v) return e.required;
  return v.length >= 8 ? undefined : e.passwordLength;
}
