/**
 * Formats a date/time from the backend (e.g. "2026-10-26T17:30:00.123") for display.
 * Returns "Date not recorded" when the value is missing or cannot be read; never guesses a date.
 */
export function formatDateTime(value) {
  if (!value) {
    return "Date not recorded";
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "Date not recorded";
  }
  return date.toLocaleString(undefined, { dateStyle: "medium", timeStyle: "short" });
}
