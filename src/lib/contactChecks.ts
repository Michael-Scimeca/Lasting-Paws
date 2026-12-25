/**
 * Checks on what a customer types about themselves, shared by the forms and
 * the server so the two cannot disagree about what is acceptable.
 *
 * An email with a typo is the expensive one: the proof, the deposit link and
 * every question about the order go to an address that does not exist, and the
 * family hears nothing.
 */

export function isValidEmail(value: string): boolean {
  const v = value.trim();
  return v.length <= 254 && /^[^\s@<>()",;:\\]+@[^\s@<>()",;:\\.]+(\.[^\s@<>()",;:\\.]+)+$/.test(v);
}

export function isValidZip(value: string): boolean {
  return /^\d{5}(-\d{4})?$/.test(value.trim());
}
