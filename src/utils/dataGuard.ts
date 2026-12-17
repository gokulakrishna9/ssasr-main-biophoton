/**
 * Runtime guard for required content fields.
 * Logs a console error naming the component and field when the value is
 * missing or empty. Never throws. Returns true when the value is present.
 */
export function guardRequiredField(
  component: string,
  field: string,
  value: unknown,
): boolean {
  let missing = false;
  try {
    missing =
      value === undefined ||
      value === null ||
      (typeof value === 'string' && value.trim() === '') ||
      (Array.isArray(value) && value.length === 0);
    if (missing) {
      console.error(
        `[dataGuard] ${component}: required field "${field}" is missing or empty`,
      );
    }
  } catch {
    // Never throw from the guard.
  }
  return !missing;
}
