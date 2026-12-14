/** Form validation helpers shared by checkout and enquiry forms. */

/** Accepts 10-digit Indian mobile numbers, optionally prefixed with +91, 91 or 0. */
export function normaliseIndianMobile(value: string): string | null {
  let digits = value.replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  else if (digits.length === 11 && digits.startsWith("0")) digits = digits.slice(1);
  return /^[6-9]\d{9}$/.test(digits) ? digits : null;
}

export function validateName(value: string): string | undefined {
  const name = value.trim();
  if (!name) return "Please enter your name.";
  if (name.length < 2) return "Name looks too short.";
  if (name.length > 60) return "Please keep the name under 60 characters.";
  if (!/^[\p{L}][\p{L}\s.'-]*$/u.test(name)) return "Please use letters only.";
  return undefined;
}

export function validateMobile(value: string): string | undefined {
  if (!value.trim()) return "Please enter your mobile number.";
  if (!normaliseIndianMobile(value)) return "Enter a valid 10-digit Indian mobile number.";
  return undefined;
}

export function validateRequiredText(
  value: string,
  label: string,
  { min = 1, max = 500 }: { min?: number; max?: number } = {},
): string | undefined {
  const text = value.trim();
  if (!text) return `Please enter ${label}.`;
  if (text.length < min) return `Please add a little more detail to ${label}.`;
  if (text.length > max) return `Please keep ${label} under ${max} characters.`;
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const email = value.trim();
  if (!email) return undefined; // optional
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ? undefined : "Please enter a valid email address.";
}
