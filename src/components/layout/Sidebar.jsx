import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  FaTachometerAlt, FaFileAlt, FaFolder, FaUpload,
  FaUsers, FaRocket, FaSignOutAlt, FaLock,
  FaBuilding, FaChevronRight, FaBell, FaTrash, FaUserCircle,
  FaCog, FaExclamationTriangle,
} from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { useTheme, COLOR_THEMES } from "../../context/ThemeContext";
import API from "../../api/api";

export default function Sidebar({ onClose }) {
  const location = useLocation();
  const { logout, user } = useAuth();
  const { layoutDesign = "classic", colorTheme = "violet" } = useTheme();
  const [expiringCount,   setExpiringCount]   = useState(0);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  const td = COLOR_THEMES[colorTheme] || COLOR_THEMES.violet;

  const isMinimal  = layoutDesign === "minimal";
  const isFloating = layoutDesign === "floating";
  const isGlass    = layoutDesign === "glass";
  const isBold     = layoutDesign === "bold";

  const isBusinessPlan = (user?.plan?.name || "").toLowerCase() === "business";
  const isBusinessUser = !!user?.business_id && isBusinessPlan;
  const isSelfUser     = !isBusinessUser;
  const isAdmin        = user?.role === "admin";
  const isStaff        = user?.role === "staff";
  const permission     = user?.permission || {};

  const canViewDocuments   = isAdmin || isSelfUser || !!permission.document_list;
  const canUploadDocuments = isAdmin || isSelfUser || !!permission.document_create;
  const canViewCategories  = isAdmin || !!(permission.category_list || permission.category_create || permission.category_edit || permission.category_delete);
  const canViewUsers       = isAdmin || !!(permission.user_list || permission.user_create || permission.user_edit || permission.user_delete);
  const canViewDepts       = isAdmin;

  useEffect(() => {
    const fetchCount = async () => {
      try {
        const res  = await API.get("/documents");
        const docs = Array.isArray(res.data) ? res.data : res.data?.data || [];
        const count = docs.filter((d) => {
          if (!d.expiry_date) return false;
          const days = Math.ceil((new Date(d.expiry_date) - new Date()) / (1000 * 60 * 60 * 24));
          return days <= 7;
        }).length;
        setExpiringCount(count);
      } catch {}
    };
    fetchCount();
  }, []);

  const menu = [
    { name: "Dashboard",       icon: <FaTachometerAlt />, path: "/dashboard",         badge: expiringCount > 0 ? expiringCount : null },
    ...(isSelfUser ? [
      ...(canViewDocuments   ? [{ name: "My Documents",    icon: <FaFileAlt />,  path: "/documents" }]        : []),
      ...(canUploadDocuments ? [{ name: "Upload Document", icon: <FaUpload />,   path: "/documents/upload" }] : []),
      ...(canViewDocuments   ? [{ name: "Trash",           icon: <FaTrash />,    path: "/documents/trash" }]  : []),
      ...(!isStaff            ? [{ name: "Upgrade Plan",   icon: <FaRocket />,   path: "/upgrade" }]          : []),
    ] : []),
    ...(isBusinessUser ? [
      ...(canViewDocuments   ? [{ name: "My Documents",    icon: <FaFileAlt />,  path: "/documents" }]        : []),
      ...(canUploadDocuments ? [{ name: "Upload Document", icon: <FaUpload />,   path: "/documents/upload" }] : []),
      ...(canViewDocuments   ? [{ name: "Trash",           icon: <FaTrash />,    path: "/documents/trash" }]  : []),
      ...(canViewDepts       ? [{ name: "Departments",     icon: <FaBuilding />, path: "/departments" }]      : []),
      ...(canViewCategories  ? [{ name: "Categories",      icon: <FaFolder />,   path: "/categories" }]       : []),
      ...(canViewUsers       ? [{ name: "Users",           icon: <FaUsers />,    path: "/users" }]            : []),
      ...(isAdmin ? [
        { name: "Permissions",  icon: <FaLock />,   path: "/permissions" },
        { name: "Upgrade Plan", icon: <FaRocket />, path: "/upgrade" },
      ] : []),
    ] : []),
    { name: "Settings", icon: <FaCog />, path: "/settings" },
  ];

  const planName  = (user?.plan?.name || user?.plan || "Free");
  const roleLabel = isSelfUser ? planName : isAdmin ? "Admin" : "Staff";
  const initials  = (user?.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  // ── DESIGN-SPECIFIC STYLES ──────────────────────────────────────────────

  const containerStyle = (() => {
    const base = {
      width: isMinimal ? 68 : isBold ? 272 : 260,
      height: isFloating ? "calc(100vh - 20px)" : "100vh",
      position: "fixed",
      left: isFloating ? 10 : 0,
      top: isFloating ? 10 : 0,
      display: "flex",
      flexDirection: "column",
      zIndex: 100,
    };

    if (isGlass) return {
      ...base,
      background: `rgba(${td.r},${td.g},${td.b},0.18)`,
      backdropFilter: "blur(24px) saturate(180%)",
      WebkitBackdropFilter: "blur(24px) saturate(180%)",
      borderRight: "1px solid rgba(255,255,255,0.22)",
      boxShadow: `4px 0 32px rgba(${td.r},${td.g},${td.b},0.2)`,
    };
    if (isBold) return {
      ...base,
      background: "#0f172a",
      borderRight: `3px solid ${td.primary}`,
      boxShadow: `4px 0 24px rgba(0,0,0,0.35)`,
    };
    if (isFloating) return {
      ...base,
      background: "var(--sidebar-grad)",
      borderRadius: 22,
      boxShadow: "6px 0 44px rgba(0,0,0,0.28), 0 0 0 1px rgba(255,255,255,0.1)",
    };
    if (isMinimal) return {
      ...base,
      background: "#0f172a",
      borderRight: "1px solid rgba(255,255,255,0.06)",
      boxShadow: "none",
      alignItems: "center",
    };
    // classic
    return {
      ...base,
      background: "var(--sidebar-grad)",
      boxShadow: "4px 0 24px rgba(79,70,229,0.25)",
    };
  })();

  const navItemStyle = (active) => {
    if (isMinimal) return {
      display: "flex", alignItems: "center", justifyContent: "center",
      width: 44, height: 44, borderRadius: 14, margin: "1px 0",
      background: active ? `rgba(${td.r},${td.g},${td.b},0.55)` : "transparent",
      border: active ? `1px solid rgba(${td.r},${td.g},${td.b},0.7)` : "1px solid transparent",
      color: active ? "#ffffff" : "rgba(255,255,255,0.5)",
      transition: "all 0.15s ease", cursor: "pointer", flexShrink: 0,
    };

    if (isBold) return {
      display: "flex", alignItems: "center", gap: "0.75rem",
      padding: "0.75rem 1.1rem", marginBottom: 2,
      borderRadius: 6,
      background: active ? `rgba(${td.r},${td.g},${td.b},0.18)` : "transparent",
      borderLeft: active ? `3px solid ${td.primary}` : "3px solid transparent",
      borderRight: "none", borderTop: "none", borderBottom: "none",
      color: active ? "#ffffff" : "rgba(255,255,255,0.55)",
      fontSize: "0.875rem", fontWeight: active ? 700 : 500,
      transition: "all 0.15s ease", cursor: "pointer",
    };

    if (isFloating) return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.65rem 0.85rem", marginBottom: 2,
      borderRadius: 14,
      background: active ? "rgba(255,255,255,0.22)" : "transparent",
      border: active ? "1px solid rgba(255,255,255,0.28)" : "1px solid transparent",
      color: active ? "#ffffff" : "rgba(255,255,255,0.72)",
      transition: "all 0.15s ease", cursor: "pointer",
    };

    // classic & glass — same structure
    return {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "0.6rem 0.75rem", marginBottom: 2,
      borderRadius: "var(--r-sm)",
      background: active ? "rgba(255,255,255,0.18)" : "transparent",
      border: active ? "1px solid rgba(255,255,255,0.22)" : "1px solid transparent",
      color: active ? "#ffffff" : "rgba(255,255,255,0.7)",
      transition: "all 0.15s ease", cursor: "pointer",
    };
  };

  const navHoverEnter = (e, active) => {
    if (!active) {
      if (isMinimal) { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; }
      else if (isBold) { e.currentTarget.style.background = `rgba(${td.r},${td.g},${td.b},0.1)`; e.currentTarget.style.color = "#fff"; }
      else { e.currentTarget.style.background = "rgba(255,255,255,0.1)"; e.currentTarget.style.color = "#fff"; }
    }
    const icon = e.currentTarget.querySelector(".nav-icon");
    if (icon) icon.style.transform = "scale(1.3) rotate(-10deg)";
  };

  const navHoverLeave = (e, active) => {
    if (!active) {
      if (isMinimal) { e.currentTarget.style.background = "transparent"; }
      else if (isBold) { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.55)"; }
      else { e.currentTarget.style.background = "transparent"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }
    }
    const icon = e.currentTarget.querySelector(".nav-icon");
    if (icon) icon.style.transform = "";
  };

  // ── BRAND SECTION ───────────────────────────────────────────────────────

  const renderBrand = () => {
    const logoBox = (
      <div className="icon-float" style={{
        width: isMinimal ? 40 : 38, height: isMinimal ? 40 : 38,
        borderRadius: isMinimal ? 14 : 11,
        background: isBold ? `rgba(${td.r},${td.g},${td.b},0.25)` : "rgba(255,255,255,0.18)",
        backdropFilter: "blur(10px)",
        border: isBold ? `1px solid ${td.primary}` : "1px solid rgba(255,255,255,0.25)",
        display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0,
      }}>
        <FaFileAlt style={{ color: isBold ? td.primary : "#fff", fontSize: "0.9rem" }} />
      </div>
    );

    if (isMinimal) return (
      <div style={{
        padding: "1.25rem 0 1rem", display: "flex", justifyContent: "center",
        borderBottom: "1px solid rgba(255,255,255,0.08)",
      }}>
        {logoBox}
      </div>
    );

    return (
      <div style={{
        padding: isFloating ? "1.35rem 1.1rem 1rem" : "1.25rem 1.1rem 1rem",
        borderBottom: `1px solid ${isBold ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.12)"}`,
        display: "flex", alignItems: "center", gap: "0.65rem",
      }}>
        {logoBox}
        <div>
          <div style={{
            fontWeight: 800, fontSize: isBold ? "1rem" : "0.95rem",
            color: "#ffffff", lineHeight: 1.2,
            letterSpacing: isBold ? "0.03em" : 0,
          }}>
            DocuVault
          </div>
          <div style={{ fontSize: "0.68rem", color: isBold ? `rgba(${td.r},${td.g},${td.b},0.85)` : "rgba(255,255,255,0.6)", marginTop: 1 }}>
            {isBold ? "DOCUMENT SYSTEM" : "Document Management"}
          </div>
        </div>
      </div>
    );
  };

  // ── NAV SECTION LABEL ───────────────────────────────────────────────────

  const renderNavLabel = () => {
    if (isMinimal || isBold) return null;
    return (
      <div style={{
        fontSize: "0.63rem", color: "rgba(255,255,255,0.45)", fontWeight: 700,
        textTransform: "uppercase", letterSpacing: "0.1em",
        padding: "0.25rem 0.6rem 0.5rem",
      }}>
        Navigation
      </div>
    );
  };

  // ── USER + LOGOUT ────────────────────────────────────────────────────────

  const renderUser = () => {
    if (isMinimal) return (
      <div style={{
        padding: "0.75rem 0", borderTop: "1px solid rgba(255,255,255,0.08)",
        display: "flex", flexDirection: "column", alignItems: "center", gap: "0.5rem",
      }}>
        <Link to="/profile" onClick={onClose} title={user?.name || "Profile"}>
          <div style={{
            width: 40, height: 40, borderRadius: "50%",
            background: `rgba(${td.r},${td.g},${td.b},0.55)`,
            border: "2px solid rgba(255,255,255,0.35)",
            display: "flex", alignItems: "center", justifyContent: "center",
            color: "#fff", fontSize: "0.72rem", fontWeight: 700, cursor: "pointer",
          }}>
            {initials}
          </div>
        </Link>
        <button
          onClick={() => setShowLogoutModal(true)}
          title="Sign Out"
          style={{
            width: 40, height: 40, borderRadius: 12, border: "1px solid rgba(239,68,68,0.3)",
            background: "rgba(239,68,68,0.12)", color: "rgba(255,255,255,0.7)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", transition: "all 0.15s ease", fontSize: "0.85rem",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.35)"; e.currentTarget.style.color = "#fff"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.12)"; e.currentTarget.style.color = "rgba(255,255,255,0.7)"; }}
        >
          <span className="icon-spin-hover"><FaSignOutAlt /></span>
        </button>
      </div>
    );

    const boldStyle = isBold ? {
      borderTop: "1px solid rgba(255,255,255,0.06)",
      padding: "0.75rem 0.85rem",
    } : {
      padding: "0.75rem",
      borderTop: "1px solid rgba(255,255,255,0.12)",
    };

    return (
      <div style={boldStyle}>
        <Link to="/profile" onClick={onClose} style={{ textDecoration: "none" }}>
          <div style={{
            display: "flex", alignItems: "center", gap: "0.65rem",
            padding: isBold ? "0.6rem 0.65rem" : "0.65rem 0.75rem",
            background: isBold ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.1)",
            border: isBold ? "1px solid rgba(255,255,255,0.06)" : "1px solid rgba(255,255,255,0.15)",
            borderRadius: isBold ? 8 : "var(--r-md)",
            marginBottom: "0.6rem", cursor: "pointer", transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = isBold ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.18)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = isBold ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.1)"; }}
          >
            <div className="user-avatar" style={{
              width: 34, height: 34, fontSize: "0.75rem",
              background: isBold ? `rgba(${td.r},${td.g},${td.b},0.4)` : "rgba(255,255,255,0.22)",
              border: `2px solid ${isBold ? td.primary : "rgba(255,255,255,0.35)"}`,
            }}>
              {initials}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: "0.82rem", fontWeight: 700, color: "#ffffff", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                {user?.name || "User"}
              </div>
              <div style={{ fontSize: "0.7rem", color: isBold ? `rgba(${td.r},${td.g},${td.b},0.85)` : "rgba(255,255,255,0.55)" }}>
                {roleLabel} · Edit profile
              </div>
            </div>
            {expiringCount > 0
              ? <span className="icon-ring" style={{ flexShrink: 0 }}><FaBell style={{ color: "#fcd34d", fontSize: "0.85rem" }} /></span>
              : <FaUserCircle style={{ color: "rgba(255,255,255,0.45)", fontSize: "0.85rem", flexShrink: 0 }} />}
          </div>
        </Link>

        <button
          onClick={() => setShowLogoutModal(true)}
          style={{
            width: "100%", display: "flex", alignItems: "center", justifyContent: "center",
            gap: "0.5rem", padding: "0.55rem",
            background: isBold ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.1)",
            border: isBold ? "1px solid rgba(239,68,68,0.25)" : "1px solid rgba(255,255,255,0.18)",
            borderRadius: isBold ? 8 : "var(--r-sm)",
            color: isBold ? "rgba(239,68,68,0.85)" : "rgba(255,255,255,0.8)",
            fontSize: "0.82rem", fontWeight: 600, cursor: "pointer", transition: "all 0.15s ease",
          }}
          onMouseEnter={(e) => { e.currentTarget.style.background = "rgba(239,68,68,0.35)"; e.currentTarget.style.color = "#ffffff"; e.currentTarget.style.borderColor = "rgba(239,68,68,0.5)"; const i = e.currentTarget.querySelector(".icon-spin-hover"); if (i) i.style.transform = "rotate(180deg)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.background = isBold ? "rgba(239,68,68,0.12)" : "rgba(255,255,255,0.1)"; e.currentTarget.style.color = isBold ? "rgba(239,68,68,0.85)" : "rgba(255,255,255,0.8)"; e.currentTarget.style.borderColor = isBold ? "rgba(239,68,68,0.25)" : "rgba(255,255,255,0.18)"; const i = e.currentTarget.querySelector(".icon-spin-hover"); if (i) i.style.transform = ""; }}
        >
          <span className="icon-spin-hover"><FaSignOutAlt /></span>
          {isBold ? "SIGN OUT" : "Sign Out"}
        </button>
      </div>
    );
  };

  // ── BOLD SECTION DIVIDER ─────────────────────────────────────────────────

  const boldSectionLabel = isBold ? (
    <div style={{
      fontSize: "0.6rem", fontWeight: 800, letterSpacing: "0.14em",
      color: `rgba(${td.r},${td.g},${td.b},0.7)`,
      textTransform: "uppercase",
      padding: "0.85rem 1.1rem 0.3rem",
    }}>
      MENU
    </div>
  ) : null;

  // ─────────────────────────────────────────────────────────────────────────

  return (
    <>
    <div style={containerStyle}>

      {renderBrand()}

      {/* ── NAVIGATION ── */}
      <div style={{
        flex: 1, overflowY: "auto",
        padding: isMinimal ? "0.75rem 0" : isBold ? "0.5rem 0" : "0.75rem 0.65rem",
        display: isMinimal ? "flex" : "block",
        flexDirection: isMinimal ? "column" : undefined,
        alignItems: isMinimal ? "center" : undefined,
      }}>
        {renderNavLabel()}
        {boldSectionLabel}

        {menu.map((item, i) => {
          const active = location.pathname === item.path;
          return (
            <Link
              key={i}
              to={item.path}
              onClick={onClose}
              title={isMinimal ? item.name : undefined}
              style={{ textDecoration: "none", display: "block" }}
            >
              <div
                style={navItemStyle(active)}
                onMouseEnter={(e) => navHoverEnter(e, active)}
                onMouseLeave={(e) => navHoverLeave(e, active)}
              >
                {isMinimal ? (
                  <span className="nav-icon" style={{ fontSize: "1rem", position: "relative" }}>
                    {item.icon}
                    {item.badge && (
                      <span style={{
                        position: "absolute", top: -4, right: -4,
                        width: 14, height: 14, borderRadius: "50%",
                        background: "#ef4444", color: "#fff",
                        fontSize: "0.5rem", fontWeight: 700,
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>{item.badge > 9 ? "9+" : item.badge}</span>
                    )}
                  </span>
                ) : (
                  <>
                    <div style={{
                      display: "flex", alignItems: "center",
                      gap: isBold ? "0.75rem" : "0.65rem",
                      fontSize: "0.875rem",
                      fontWeight: active ? 700 : isBold ? 500 : 400,
                    }}>
                      <span className="nav-icon" style={{ fontSize: "0.85rem", opacity: active ? 1 : 0.75 }}>
                        {item.icon}
                      </span>
                      {isBold
                        ? <span style={{ letterSpacing: "0.02em" }}>{item.name}</span>
                        : item.name}
                    </div>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.4rem" }}>
                      {item.badge && (
                        <span className="nav-badge">{item.badge > 99 ? "99+" : item.badge}</span>
                      )}
                      {active && !isBold && <FaChevronRight style={{ fontSize: "0.6rem", opacity: 0.7 }} />}
                    </div>
                  </>
                )}
              </div>
            </Link>
          );
        })}
      </div>

      {renderUser()}
    </div>

    {/* ── LOGOUT MODAL ── */}
    {showLogoutModal && (
      <div
        style={{
          position: "fixed", inset: 0, zIndex: 9999,
          background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
          display: "flex", alignItems: "center", justifyContent: "center",
          padding: "1.5rem", animation: "fadeIn 0.18s ease",
        }}
        onClick={() => setShowLogoutModal(false)}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "var(--c-surface)",
            border: "1.5px solid var(--c-border-hover)",
            borderRadius: "var(--r-xl)",
            padding: "2rem", width: "100%", maxWidth: 380,
            textAlign: "center", boxShadow: "var(--shadow-lg)",
            animation: "slideUp 0.22s ease",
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
              onClick={() => setShowLogoutModal(false)}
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
