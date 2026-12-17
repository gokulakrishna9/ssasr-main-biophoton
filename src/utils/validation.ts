/**
 * Returns true only for strings of the form `local@domain`, where `local` is
 * non-empty and `domain` contains at least one `.` with non-empty text on both
 * sides. Whitespace and additional `@` characters are not allowed.
 */
const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

export function isValidEmail(value: string): boolean {
  return typeof value === 'string' && EMAIL_PATTERN.test(value);
}
