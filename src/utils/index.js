// ── Date helpers ─────────────────────────────────────────────
export function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
}

export function formatDate(dateStr, options = {}) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", {
    day:   "numeric",
    month: "short",
    year:  "numeric",
    ...options,
  });
}

export function daysLabel(days) {
  if (days === null) return "No expiry";
  if (days < 0)      return `Expired ${Math.abs(days)}d ago`;
  if (days === 0)    return "Expires today";
  if (days === 1)    return "Expires tomorrow";
  return `${days} days left`;
}

export function daysBadgeClass(days) {
  if (days === null) return "";
  if (days < 0)  return "days-expired";
  if (days <= 1) return "days-critical";
  if (days <= 3) return "days-warning";
  return "days-info";
}

// ── File helpers ──────────────────────────────────────────────
export function formatFileSize(bytes) {
  if (!bytes) return "—";
  if (bytes < 1024)        return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileExtension(fileName) {
  return (fileName || "").split(".").pop().toLowerCase();
}

// ── String helpers ────────────────────────────────────────────
export function initials(name, maxChars = 2) {
  return (name || "U")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, maxChars);
}

export function capitalize(str) {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
}

// ── Greeting ─────────────────────────────────────────────────
export function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 18) return "Good afternoon";
  return "Good evening";
}
