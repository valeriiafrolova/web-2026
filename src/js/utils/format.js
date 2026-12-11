const ESCAPES = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };

export const esc = (value) => String(value ?? "").replace(/[&<>"']/g, (char) => ESCAPES[char]);

export const money = (value) => `$${Number(value).toLocaleString("en-US")}`;

export const number = (value) => Number(value).toLocaleString("en-US");

export const initials = (name) =>
  String(name)
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join("");

export function duration(minutes) {
  const total = Math.max(1, Math.round(minutes));
  const hours = Math.floor(total / 60);
  const rest = total % 60;
  if (!hours) {
    return `${rest} min`;
  }
  return rest ? `${hours} h ${rest} min` : `${hours} h`;
}

export function clipMinutes(clock) {
  const [minutes, seconds] = clock.split(":").map(Number);
  return minutes + seconds / 60;
}

export function monthYear(iso) {
  const date = new Date(iso);
  return {
    iso: iso.slice(0, 7),
    label: date.toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" })
  };
}

export const stars = (rating) => "★".repeat(Math.round(rating));

export const slugify = (value) =>
  String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
