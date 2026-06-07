import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import { useTheme, COLOR_THEMES } from "../../context/ThemeContext";
import { useLocation } from "react-router-dom";
import { FaSignOutAlt, FaStar, FaRocket, FaCrown, FaLeaf, FaExclamationTriangle } from "react-icons/fa";
import NotificationBell from "./NotificationBell";

const PAGE_MAP = {
  "/dashboard":         { title: "Dashboard",       subtitle: "Overview & documents requiring attention" },
  "/documents":         { title: "My Documents",    subtitle: "Browse and manage your files" },
  "/documents/upload":  { title: "Upload Document", subtitle: "Add a new document to the system" },
  "/categories":        { title: "Categories",      subtitle: "Organise documents by category" },
  "/departments":       { title: "Departments",     subtitle: "Manage departments and notification emails" },
  "/users":             { title: "Team Users",      subtitle: "Invite and manage team members" },
  "/permissions":       { title: "Permissions",     subtitle: "Control what each user can access" },
  "/upgrade":           { title: "Upgrade Plan",    subtitle: "Choose the plan that fits your needs" },
  "/settings":          { title: "Settings",        subtitle: "Customise your DocuVault experience" },
  "/documents/trash":   { title: "Trash",           subtitle: "Restore or permanently delete documents" },
  "/profile":           { title: "My Profile",      subtitle: "Manage your account and security" },
};

const PLAN_CHIPS = {
  free:         { label: "Free",         icon: <FaLeaf />,   cls: "plan-chip-free"         },
  individual:   { label: "Individual",   icon: <FaStar />,   cls: "plan-chip-individual"   },
  professional: { label: "Professional", icon: <FaRocket />, cls: "plan-chip-professional" },
  business:     { label: "Business",     icon: <FaCrown />,  cls: "plan-chip-business"     },
};

export default function Header() {
  const { user, logout } = useAuth();
  const { layoutDesign = "classic", colorTheme = "violet" } = useTheme();
  const location = useLocation();
  const [showModal, setShowModal] = useState(false);

  const td       = COLOR_THEMES[colorTheme] || COLOR_THEMES.violet;
  const page     = PAGE_MAP[location.pathname] || { title: "Dashboard", subtitle: "" };
  const initials = (user?.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
  const planName = (user?.plan?.name || "Free").toLowerCase();
  const planChip = PLAN_CHIPS[planName] || PLAN_CHIPS.free;
  const isBusinessUser = !!user?.business_id && planName === "business";
  const roleLabel = isBusinessUser ? (user?.role === "admin" ? "Admin" : "Staff") : planChip.label;

  const isMinimal  = layoutDesign === "minimal";
  const isFloating = layoutDesign === "floating";
  const isGlass    = layoutDesign === "glass";
  const isBold     = layoutDesign === "bold";

  // ── HEADER CONTAINER STYLE ───────────────────────────────────────────────

  const headerStyle = (() => {
    if (isMinimal) return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.6rem 0", marginBottom: "1.5rem",
      background: "transparent", border: "none", boxShadow: "none",
      flexWrap: "wrap", gap: "0.75rem",
    };

    if (isFloating) return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.85rem 1.35rem", marginBottom: "1.5rem",
      background: "var(--c-surface)",
      border: "1px solid var(--c-border)",
      borderRadius: 18,
      boxShadow: "0 8px 32px rgba(0,0,0,0.1), 0 1px 0 rgba(255,255,255,0.8) inset",
      flexWrap: "wrap", gap: "0.75rem",
    };

    if (isGlass) return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.85rem 1.25rem", marginBottom: "1.5rem",
      background: "rgba(255,255,255,0.55)",
      backdropFilter: "blur(12px) saturate(160%)",
      WebkitBackdropFilter: "blur(12px) saturate(160%)",
      border: "1px solid rgba(255,255,255,0.65)",
      borderRadius: "var(--r-lg)",
      boxShadow: `0 4px 24px rgba(${td.r},${td.g},${td.b},0.08)`,
      flexWrap: "wrap", gap: "0.75rem",
    };

    if (isBold) return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.9rem 1.35rem", marginBottom: "1.5rem",
      background: `linear-gradient(135deg, ${td.primaryDark}, ${td.primary})`,
      border: "none",
      borderRadius: "var(--r-lg)",
      boxShadow: `0 4px 20px rgba(${td.r},${td.g},${td.b},0.4)`,
      flexWrap: "wrap", gap: "0.75rem",
    };

    // classic
    return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.85rem 1.25rem", marginBottom: "1.5rem",
      background: "var(--c-surface)",
      border: "1px solid var(--c-border)",
      borderRadius: "var(--r-lg)",
      boxShadow: "var(--shadow-sm)",
      flexWrap: "wrap", gap: "0.75rem",
    };
  })();

  // Text colors for bold header (white on colored BG)
  const titleColor    = isBold ? "#ffffff" : "var(--c-text)";
  const subtitleColor = isBold ? "rgba(255,255,255,0.7)" : "var(--c-text-3)";
  const logoutBg      = isBold ? "rgba(255,255,255,0.15)" : "rgba(239,68,68,0.08)";
  const logoutBorder  = isBold ? "rgba(255,255,255,0.25)" : "rgba(239,68,68,0.2)";
  const logoutColor   = isBold ? "rgba(255,255,255,0.85)" : "var(--c-danger)";
  const userBadgeBg   = isBold ? "rgba(255,255,255,0.15)" : "var(--c-surface-2)";
  const userBadgeBorder = isBold ? "rgba(255,255,255,0.25)" : "var(--c-border)";

  return (
    <>
      <div style={headerStyle}>

        {/* ── LEFT: Page title ── */}
        <div>
          {isBold ? (
            <>
              <div style={{ fontSize: "0.65rem", fontWeight: 700, color: `rgba(${td.r},${td.g},${td.b},0.4)` /* lighter on white bg */ , letterSpacing: "0.1em", textTransform: "uppercase", color: "rgba(255,255,255,0.55)", marginBottom: 2 }}>
                DocuVault
              </div>
              <h1 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: "#fff", lineHeight: 1.2, letterSpacing: "-0.01em" }}>
                {page.title}
              </h1>
            </>
          ) : (
            <>
              <h1 className="header-title" style={{ color: titleColor }}>{page.title}</h1>
              {page.subtitle && <p className="header-subtitle" style={{ color: subtitleColor }}>{page.subtitle}</p>}
            </>
          )}
        </div>

        {/* ── RIGHT: Controls ── */}
        <div className="header-right">

          {/* Plan chip */}
          {!isBold && (
            <span className={`plan-chip ${planChip.cls}`}>
              {planChip.icon} {planChip.label}
            </span>
          )}

          {isBold && (
            <span style={{
              display: "flex", alignItems: "center", gap: "0.35rem",
              padding: "4px 12px",
              background: "rgba(255,255,255,0.18)",
              border: "1px solid rgba(255,255,255,0.3)",
              borderRadius: 20, fontSize: "0.75rem", fontWeight: 700,
              color: "#ffffff",
            }}>
              {planChip.icon} {planChip.label}
            </span>
          )}

          <NotificationBell />

          {/* User badge */}
          <div className="user-badge" style={{
            background: userBadgeBg,
            border: `1.5px solid ${userBadgeBorder}`,
          }}>
            <div className="user-avatar">{initials}</div>
            <div className="user-info">
              <span className="user-name" style={{ color: titleColor }}>{user?.name || "Guest"}</span>
              <span className="user-role" style={{ color: subtitleColor }}>{roleLabel}</span>
            </div>
          </div>

          {/* Logout button */}
          <button
            className="header-logout btn"
            onClick={() => setShowModal(true)}
            style={{
              background: logoutBg,
              border: `1px solid ${logoutBorder} !important`,
              color: `${logoutColor} !important`,
            }}
          >
            <FaSignOutAlt style={{ marginRight: 6 }} />
            {isBold ? "LOGOUT" : "Logout"}
          </button>

        </div>
      </div>

      {/* ── Minimal design: page title below the bar ── */}
      {isMinimal && (
        <div style={{ marginBottom: "1.25rem" }}>
          <h1 style={{ margin: 0, fontSize: "1.45rem", fontWeight: 800, color: "var(--c-text)", lineHeight: 1.2 }}>
            {page.title}
          </h1>
          {page.subtitle && (
            <p style={{ margin: "4px 0 0", fontSize: "0.8rem", color: "var(--c-text-3)" }}>
              {page.subtitle}
            </p>
          )}
        </div>
      )}

      {/* ── LOGOUT CONFIRMATION ── */}
      {showModal && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 9999,
            background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
            display: "flex", alignItems: "center", justifyContent: "center",
            padding: "1.5rem", animation: "fadeIn 0.18s ease",
          }}
          onClick={() => setShowModal(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            style={{
              background: "var(--c-surface)", border: "1.5px solid var(--c-border-hover)",
              borderRadius: "var(--r-xl)", padding: "2rem",
              width: "100%", maxWidth: 380, textAlign: "center",
              boxShadow: "var(--shadow-lg)", animation: "slideUp 0.22s ease",
            }}
          >
            <div style={{
              width: 56, height: 56, borderRadius: "50%",
              background: "rgba(239,68,68,0.1)", border: "2px solid rgba(239,68,68,0.2)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 1.1rem",
            }}>
              <FaExclamationTriangle style={{ fontSize: "1.4rem", color: "var(--c-danger)" }} />
            </div>
            <h5 style={{ margin: "0 0 0.4rem", fontWeight: 800, fontSize: "1.05rem", color: "var(--c-text)" }}>Sign out?</h5>
            <p style={{ margin: "0 0 1.6rem", fontSize: "0.83rem", color: "var(--c-text-3)", lineHeight: 1.55 }}>
              You will be logged out of your account.<br />Any unsaved changes will be lost.
            </p>
            <div style={{ display: "flex", gap: "0.65rem" }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  flex: 1, padding: "0.6rem",
                  background: "var(--c-surface-2)", border: "1.5px solid var(--c-border-hover)",
                  borderRadius: "var(--r-sm)", color: "var(--c-text-2)",
                  fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-hover)"; e.currentTarget.style.color = "var(--c-text)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "var(--c-surface-2)"; e.currentTarget.style.color = "var(--c-text-2)"; }}
              >
                Cancel
              </button>
              <button
                onClick={logout}
                style={{
                  flex: 1, padding: "0.6rem",
                  background: "linear-gradient(135deg, #ef4444, #dc2626)", border: "none",
                  borderRadius: "var(--r-sm)", color: "#fff",
                  fontSize: "0.875rem", fontWeight: 600, cursor: "pointer", transition: "all 0.15s ease",
                  boxShadow: "0 4px 14px rgba(239,68,68,0.35)",
                  display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
                onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "none"; }}
              >
                <FaSignOutAlt style={{ fontSize: "0.8rem" }} /> Yes, sign out
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
