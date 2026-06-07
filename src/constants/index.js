// ── API Base ──────────────────────────────────────────────────
export const API_BASE_URL = "http://localhost/dms/api";

// ── Routes ───────────────────────────────────────────────────
export const ROUTES = {
  LOGIN:       "/login",
  DASHBOARD:   "/dashboard",
  DOCUMENTS:   "/documents",
  UPLOAD:      "/documents/upload",
  CATEGORIES:  "/categories",
  DEPARTMENTS: "/departments",
  USERS:       "/users",
  PERMISSIONS: "/permissions",
  UPGRADE:     "/upgrade",
};

// ── Plans ────────────────────────────────────────────────────
export const PLAN_NAMES = {
  FREE:         "Free",
  INDIVIDUAL:   "Individual",
  PROFESSIONAL: "Professional",
  BUSINESS:     "Business",
};

export const PLAN_LIMITS = {
  Free:         5,
  Individual:   50,
  Professional: 200,
  Business:     Infinity,
};

// ── User Roles ───────────────────────────────────────────────
export const ROLES = {
  ADMIN: "admin",
  STAFF: "staff",
  USER:  "user",
};

// ── Document Statuses ────────────────────────────────────────
export const DOC_STATUS = {
  ACTIVE:   "active",
  RENEWED:  "renewed",
  EXPIRED:  "expired",
  EXPIRING: "expiring",
};

// ── Expiry Thresholds (days) ─────────────────────────────────
export const EXPIRY_THRESHOLDS = {
  CRITICAL:  1,   // expires today or tomorrow
  WARNING:   3,   // 2–3 days
  ATTENTION: 7,   // 4–7 days
};

// ── Local Storage Keys ───────────────────────────────────────
export const STORAGE_KEYS = {
  TOKEN: "token",
  USER:  "user",
};
