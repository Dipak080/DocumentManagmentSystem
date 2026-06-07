import { useState } from "react";
import { Link } from "react-router-dom";
import { useTheme, COLOR_THEMES, LAYOUT_DESIGNS } from "../../context/ThemeContext";
import { useAuth } from "../../context/AuthContext";
import {
  FaPalette, FaMoon, FaSun, FaDesktop, FaCheck,
  FaCompress, FaExpand, FaUser, FaLayerGroup,
} from "react-icons/fa";

function SettingRow({ icon, title, subtitle, children }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", justifyContent: "space-between",
      gap: "1rem", padding: "1rem 1.25rem",
      borderBottom: "1px solid var(--c-border)",
      flexWrap: "wrap",
    }}>
      <div style={{ display: "flex", alignItems: "center", gap: "0.85rem", flex: 1, minWidth: 0 }}>
        <div style={{
          width: 36, height: 36, borderRadius: 10, flexShrink: 0,
          background: "var(--c-primary-alpha)", color: "var(--c-primary)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "0.9rem",
        }}>
          {icon}
        </div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: "0.88rem", fontWeight: 600, color: "var(--c-text)" }}>{title}</div>
          {subtitle && <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)", marginTop: 2 }}>{subtitle}</div>}
        </div>
      </div>
      <div style={{ flexShrink: 0 }}>{children}</div>
    </div>
  );
}

function SectionHeader({ title }) {
  return (
    <div style={{
      padding: "0.6rem 1.25rem 0.4rem",
      fontSize: "0.68rem", fontWeight: 700, color: "var(--c-text-3)",
      textTransform: "uppercase", letterSpacing: "0.09em",
      background: "var(--c-surface-2)",
      borderBottom: "1px solid var(--c-border)",
    }}>
      {title}
    </div>
  );
}

// ── Mini sidebar-preview card for each theme ──────────────────────────────
function ThemeCard({ id, data, active, onClick }) {
  const [hovered, setHovered] = useState(false);

  return (
    <button
      onClick={() => onClick(id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: "1 1 140px",
        minWidth: 130, maxWidth: 200,
        padding: 0,
        borderRadius: "var(--r-md)",
        border: active
          ? `2.5px solid ${data.preview.dot}`
          : "2px solid var(--c-border-hover)",
        background: "transparent",
        cursor: "pointer",
        overflow: "hidden",
        transition: "all 0.2s ease",
        boxShadow: active
          ? `0 0 0 4px ${data.preview.dot}22, var(--shadow-md)`
          : hovered ? "var(--shadow-sm)" : "none",
        transform: hovered && !active ? "translateY(-2px)" : "none",
        position: "relative",
      }}
    >
      {/* ── Mini app preview ── */}
      <div style={{ display: "flex", height: 80, overflow: "hidden" }}>
        {/* Sidebar strip */}
        <div style={{
          width: "32%",
          backgroundImage: `linear-gradient(180deg, ${data.preview.from}, ${data.preview.to})`,
          display: "flex", flexDirection: "column",
          padding: "8px 5px", gap: 5,
        }}>
          <div style={{ width: 16, height: 16, borderRadius: 4, background: "rgba(255,255,255,0.35)", alignSelf: "center" }} />
          {[1, 0.6, 0.6, 0.45].map((op, i) => (
            <div key={i} style={{ height: 5, borderRadius: 3, background: `rgba(255,255,255,${op})`, width: "90%" }} />
          ))}
        </div>
        {/* Content area */}
        <div style={{
          flex: 1,
          background: data.preview.bg,
          padding: "8px 7px",
          display: "flex", flexDirection: "column", gap: 4,
        }}>
          {/* Header bar */}
          <div style={{ height: 6, borderRadius: 3, background: "rgba(0,0,0,0.1)", width: "90%" }} />
          {/* Stat cards row */}
          <div style={{ display: "flex", gap: 3, marginTop: 2 }}>
            {[data.preview.dot, "#10b981", "#f59e0b"].map((c, i) => (
              <div key={i} style={{ flex: 1, height: 18, borderRadius: 3, background: `${c}22`, border: `1px solid ${c}44` }} />
            ))}
          </div>
          {/* Table rows */}
          {[0.07, 0.05, 0.05].map((op, i) => (
            <div key={i} style={{ height: 5, borderRadius: 3, background: `rgba(0,0,0,${op})`, width: i === 0 ? "80%" : i === 1 ? "65%" : "55%" }} />
          ))}
        </div>
      </div>

      {/* ── Label ── */}
      <div style={{
        padding: "0.55rem 0.7rem",
        background: active ? `${data.preview.dot}14` : "var(--c-surface-2)",
        borderTop: `1px solid ${active ? data.preview.dot + "33" : "var(--c-border)"}`,
        textAlign: "left",
        position: "relative",
      }}>
        {active && (
          <div style={{
            position: "absolute", top: -10, right: 8,
            width: 20, height: 20, borderRadius: "50%",
            background: data.preview.dot,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 2px 8px ${data.preview.dot}66`,
          }}>
            <FaCheck style={{ fontSize: "0.55rem", color: "#fff" }} />
          </div>
        )}
        <div style={{
          fontSize: "0.78rem", fontWeight: 700, lineHeight: 1.2,
          color: active ? data.preview.dot : "var(--c-text)",
        }}>
          {data.name}
        </div>
        <div style={{ fontSize: "0.65rem", color: "var(--c-text-3)", marginTop: 2 }}>
          {data.desc}
        </div>
        {/* Color dots */}
        <div style={{ display: "flex", gap: 3, marginTop: 5 }}>
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: data.preview.dot }} />
          <div style={{ width: 8, height: 8, borderRadius: "50%", backgroundImage: `linear-gradient(135deg, ${data.preview.from}, ${data.preview.to})` }} />
          <div style={{ width: 8, height: 8, borderRadius: "50%", background: data.preview.bg, border: "1px solid rgba(0,0,0,0.12)" }} />
        </div>
      </div>
    </button>
  );
}

// ── Layout design mini mockup card ───────────────────────────────────────
function LayoutCard({ id, data, active, onClick }) {
  const [hovered, setHovered] = useState(false);

  const sidebarW = { classic: "28%", floating: "26%", glass: "28%", bold: "30%", minimal: "14%" }[id] || "28%";

  const sidebarStyle = (() => {
    if (id === "glass")    return { background: "rgba(120,100,200,0.25)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.5)" };
    if (id === "bold")     return { background: "#111827", borderRight: "2.5px solid #6366f1" };
    if (id === "minimal")  return { background: "#0f172a" };
    if (id === "floating") return { background: "linear-gradient(180deg,#4f46e5,#a855f7)", borderRadius: "0 0 8px 8px", margin: "4px 0 4px 4px", height: "calc(100% - 8px)" };
    return { background: "linear-gradient(180deg,#4f46e5,#a855f7)" }; // classic
  })();

  const headerStyle = (() => {
    if (id === "minimal")  return { background: "transparent", border: "none" };
    if (id === "floating") return { background: "#ffffff", borderRadius: 8, margin: "0 4px 4px", boxShadow: "0 2px 8px rgba(0,0,0,0.12)" };
    if (id === "glass")    return { background: "rgba(255,255,255,0.55)", backdropFilter: "blur(4px)", border: "1px solid rgba(255,255,255,0.7)" };
    if (id === "bold")     return { background: "linear-gradient(135deg,#4f46e5,#7c3aed)" };
    return { background: "#ffffff", border: "1px solid rgba(0,0,0,0.08)" }; // classic
  })();

  const navDots = id === "minimal"
    ? [1, 0.6, 0.6, 0.45].map((op, i) => (
        <div key={i} style={{ width: 10, height: 10, borderRadius: "50%", background: `rgba(255,255,255,${op})`, margin: "3px auto" }} />
      ))
    : [1, 0.6, 0.6, 0.45].map((op, i) => (
        <div key={i} style={{ height: 5, borderRadius: 3, background: `rgba(255,255,255,${op})`, width: id === "bold" ? "90%" : "80%", marginBottom: 4,
          borderLeft: id === "bold" && i === 0 ? "2px solid #818cf8" : "none",
        }} />
      ));

  return (
    <button
      onClick={() => onClick(id)}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      style={{
        flex: "1 1 130px", minWidth: 120, maxWidth: 200,
        padding: 0, borderRadius: "var(--r-md)", cursor: "pointer", overflow: "hidden",
        border: active ? "2.5px solid var(--c-primary)" : "2px solid var(--c-border-hover)",
        background: "transparent", transition: "all 0.2s ease",
        boxShadow: active ? "0 0 0 4px var(--c-primary-alpha), var(--shadow-md)" : hovered ? "var(--shadow-sm)" : "none",
        transform: hovered && !active ? "translateY(-2px)" : "none",
      }}
    >
      {/* ── Mini app mockup ── */}
      <div style={{
        height: 72, background: "#e5e7eb",
        display: "flex", overflow: "hidden", position: "relative",
      }}>
        {/* Sidebar */}
        <div style={{
          width: sidebarW, display: "flex", flexDirection: "column",
          padding: id === "minimal" ? "6px 0" : "6px 5px",
          alignItems: id === "minimal" ? "center" : "flex-start",
          position: "relative", flexShrink: 0,
          ...sidebarStyle,
        }}>
          {/* Brand dot */}
          {id !== "minimal" && (
            <div style={{
              width: 14, height: 14, borderRadius: 4,
              background: id === "bold" ? "rgba(99,102,241,0.5)" : "rgba(255,255,255,0.35)",
              marginBottom: 5, flexShrink: 0,
            }} />
          )}
          {id === "minimal" && (
            <div style={{ width: 12, height: 12, borderRadius: "50%", background: "rgba(255,255,255,0.35)", marginBottom: 6 }} />
          )}
          {navDots}
        </div>

        {/* Content area */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", background: "#f3f4f6", overflow: "hidden" }}>
          {/* Header bar */}
          <div style={{
            height: id === "minimal" ? 16 : 18,
            ...headerStyle,
            display: "flex", alignItems: "center", paddingLeft: 6, gap: 4,
            flexShrink: 0,
          }}>
            <div style={{ height: 5, borderRadius: 3, background: id === "bold" ? "rgba(255,255,255,0.85)" : "rgba(0,0,0,0.15)", width: "45%" }} />
            <div style={{ height: 14, width: 14, borderRadius: "50%", background: id === "bold" ? "rgba(255,255,255,0.3)" : "rgba(0,0,0,0.1)", marginLeft: "auto", marginRight: 4, flexShrink: 0 }} />
          </div>
          {/* Content */}
          <div style={{ flex: 1, padding: "4px 5px", display: "flex", flexDirection: "column", gap: 3 }}>
            <div style={{ display: "flex", gap: 3 }}>
              {[0.2, 0.15, 0.12].map((op, i) => (
                <div key={i} style={{ flex: 1, height: 14, borderRadius: 3, background: `rgba(99,102,241,${op})` }} />
              ))}
            </div>
            <div style={{ height: 4, borderRadius: 2, background: "rgba(0,0,0,0.08)", width: "80%" }} />
            <div style={{ height: 4, borderRadius: 2, background: "rgba(0,0,0,0.06)", width: "65%" }} />
          </div>
        </div>
      </div>

      {/* ── Label ── */}
      <div style={{
        padding: "0.5rem 0.75rem", textAlign: "left",
        background: active ? "var(--c-primary-alpha)" : "var(--c-surface-2)",
        borderTop: `1px solid ${active ? "var(--c-border-hover)" : "var(--c-border)"}`,
        position: "relative",
      }}>
        {active && (
          <div style={{
            position: "absolute", top: -10, right: 8,
            width: 20, height: 20, borderRadius: "50%",
            background: "var(--c-primary)",
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: "0 2px 8px var(--c-primary-alpha)",
          }}>
            <FaCheck style={{ fontSize: "0.55rem", color: "#fff" }} />
          </div>
        )}
        <div style={{ fontSize: "0.77rem", fontWeight: 700, color: active ? "var(--c-primary)" : "var(--c-text)", lineHeight: 1.2 }}>
          {data.name}
        </div>
        <div style={{ fontSize: "0.64rem", color: "var(--c-text-3)", marginTop: 2, lineHeight: 1.35 }}>
          {data.desc}
        </div>
      </div>
    </button>
  );
}

const MODES = [
  { id: "light",  label: "Light",  icon: <FaSun />,     desc: "Clean white interface" },
  { id: "dark",   label: "Dark",   icon: <FaMoon />,    desc: "Easy on the eyes"      },
  { id: "system", label: "System", icon: <FaDesktop />, desc: "Follows OS setting"    },
];

export default function Settings() {
  const { theme, setTheme, colorTheme, setColorTheme, layoutDesign, setLayoutDesign, compact, setCompact } = useTheme();
  const { user } = useAuth();
  const [saved, setSaved] = useState(false);

  const flash = () => { setSaved(true); setTimeout(() => setSaved(false), 1800); };

  const handleColorTheme  = (key) => { setColorTheme(key);    flash(); };
  const handleLayoutDesign = (key) => { setLayoutDesign(key); flash(); };
  const handleTheme   = (id)  => { setTheme(id);         flash(); };
  const handleCompact = ()    => { setCompact(!compact); flash(); };

  const activeThemeData = COLOR_THEMES[colorTheme] || COLOR_THEMES.violet;

  return (
    <div>
      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Settings</h2>
          <p>Customise your DocuVault experience</p>
        </div>
        {saved && (
          <div style={{
            display: "flex", alignItems: "center", gap: "0.4rem",
            padding: "0.45rem 1rem",
            background: "var(--c-success-alpha)",
            border: "1.5px solid rgba(16,185,129,0.3)",
            borderRadius: "var(--r-sm)",
            color: "var(--c-success)", fontSize: "0.82rem", fontWeight: 600,
            animation: "fadeSlideIn 0.25s ease",
          }}>
            <FaCheck style={{ fontSize: "0.75rem" }} /> Saved
          </div>
        )}
      </div>

      <div className="row g-3">

        {/* ── LEFT: APPEARANCE ── */}
        <div className="col-12 col-lg-8">
          <div className="section-card">
            <div className="section-card-header">
              <span className="section-card-title">
                <FaPalette style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                Appearance
              </span>
              <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                {/* Layout design badge */}
                <span style={{
                  display: "flex", alignItems: "center",
                  fontSize: "0.72rem", fontWeight: 700,
                  padding: "3px 10px", borderRadius: 20,
                  background: "var(--c-primary-alpha)",
                  color: "var(--c-primary)",
                  border: "1px solid var(--c-border-hover)",
                }}>
                  <FaLayerGroup style={{ marginRight: 4, fontSize: "0.65rem" }} />
                  {LAYOUT_DESIGNS[layoutDesign]?.name || "Classic"}
                </span>
                {/* Active theme badge */}
                <span style={{
                  fontSize: "0.72rem", fontWeight: 700,
                  padding: "3px 10px", borderRadius: 20,
                  background: `${activeThemeData.preview.dot}18`,
                  color: activeThemeData.preview.dot,
                  border: `1px solid ${activeThemeData.preview.dot}44`,
                }}>
                  {activeThemeData.name}
                </span>
              </div>
            </div>

            {/* ── DESIGN THEME ── */}
            <SectionHeader title="Design Theme — Colors" />
            <div style={{ padding: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {Object.entries(COLOR_THEMES).map(([key, data]) => (
                <ThemeCard
                  key={key}
                  id={key}
                  data={data}
                  active={colorTheme === key}
                  onClick={handleColorTheme}
                />
              ))}
            </div>

            {/* ── LAYOUT DESIGN ── */}
            <SectionHeader title="Layout Design — Sidebar & Navbar Style" />
            <div style={{ padding: "1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {Object.entries(LAYOUT_DESIGNS).map(([key, data]) => (
                <LayoutCard
                  key={key}
                  id={key}
                  data={data}
                  active={layoutDesign === key}
                  onClick={handleLayoutDesign}
                />
              ))}
            </div>

            {/* ── MODE (light / dark / system) ── */}
            <SectionHeader title="Mode" />
            <div style={{ padding: "1.1rem 1.25rem", display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
              {MODES.map((m) => {
                const active = theme === m.id;
                const disabled = activeThemeData.dark && m.id !== "dark";
                return (
                  <button
                    key={m.id}
                    onClick={() => !disabled && handleTheme(m.id)}
                    title={disabled ? "Midnight Pro is always dark" : undefined}
                    style={{
                      flex: "1 1 100px",
                      padding: "0.85rem 0.65rem",
                      borderRadius: "var(--r-md)",
                      border: active ? "2px solid var(--c-primary)" : "2px solid var(--c-border-hover)",
                      background: active ? "var(--c-primary-alpha)" : "var(--c-surface-2)",
                      cursor: disabled ? "not-allowed" : "pointer",
                      transition: "all 0.15s ease",
                      display: "flex", flexDirection: "column", alignItems: "center", gap: "0.45rem",
                      position: "relative",
                      opacity: disabled ? 0.45 : 1,
                    }}
                  >
                    {active && (
                      <div style={{
                        position: "absolute", top: 7, right: 7,
                        width: 17, height: 17, borderRadius: "50%",
                        background: "var(--c-primary)",
                        display: "flex", alignItems: "center", justifyContent: "center",
                      }}>
                        <FaCheck style={{ fontSize: "0.5rem", color: "#fff" }} />
                      </div>
                    )}
                    <span style={{ fontSize: "1.1rem", color: active ? "var(--c-primary)" : "var(--c-text-3)" }}>
                      {m.icon}
                    </span>
                    <div style={{ fontSize: "0.8rem", fontWeight: 600, color: active ? "var(--c-primary)" : "var(--c-text)" }}>
                      {m.label}
                    </div>
                    <div style={{ fontSize: "0.7rem", color: "var(--c-text-3)", textAlign: "center", lineHeight: 1.3 }}>
                      {m.id === "dark" && activeThemeData.dark ? "Always on" : m.desc}
                    </div>
                  </button>
                );
              })}
            </div>

            {/* ── LAYOUT DENSITY ── */}
            <SectionHeader title="Layout Density" />
            <SettingRow
              icon={compact ? <FaCompress /> : <FaExpand />}
              title="Compact Mode"
              subtitle="Reduce padding and spacing for a denser, more information-rich layout"
            >
              <label className="status-toggle" style={{ cursor: "pointer" }}>
                <input type="checkbox" checked={compact} onChange={handleCompact} />
                <span className="status-slider" />
              </label>
            </SettingRow>

            <div style={{ height: 1 }} />
          </div>
        </div>

        {/* ── RIGHT COLUMN ── */}
        <div className="col-12 col-lg-4">

          {/* ACCOUNT */}
          <div className="section-card" style={{ marginBottom: "1rem" }}>
            <div className="section-card-header">
              <span className="section-card-title">
                <FaUser style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                Account
              </span>
            </div>
            <div style={{ padding: "1.25rem" }}>
              {/* AVATAR ROW */}
              <div style={{
                display: "flex", alignItems: "center", gap: "0.85rem",
                padding: "0.85rem", background: "var(--c-surface-2)",
                borderRadius: "var(--r-md)", marginBottom: "1rem",
                border: "1.5px solid var(--c-border)",
              }}>
                <div className="user-avatar" style={{ width: 44, height: 44, fontSize: "0.85rem", flexShrink: 0 }}>
                  {(user?.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2)}
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 700, fontSize: "0.9rem", color: "var(--c-text)", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
                    {user?.name || "—"}
                  </div>
                  <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)", marginTop: 2 }}>
                    {user?.email || "—"}
                  </div>
                </div>
              </div>

              {[
                { label: "Role",    value: user?.role || "owner" },
                { label: "Plan",    value: user?.plan?.name || user?.plan || "Free" },
                { label: "Account", value: user?.business_id ? "Business" : "Personal" },
              ].map((row) => (
                <div key={row.label} style={{
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "0.5rem 0", borderBottom: "1px solid var(--c-border)",
                  fontSize: "0.82rem",
                }}>
                  <span style={{ color: "var(--c-text-3)" }}>{row.label}</span>
                  <span style={{ fontWeight: 600, color: "var(--c-text-2)", textTransform: "capitalize" }}>
                    {row.value}
                  </span>
                </div>
              ))}

              <Link
                to="/profile"
                style={{
                  display: "block", textAlign: "center", marginTop: "1rem",
                  padding: "0.55rem",
                  background: "var(--c-primary-alpha)",
                  border: "1.5px solid rgba(99,102,241,0.2)",
                  borderRadius: "var(--r-sm)",
                  color: "var(--c-primary)", fontWeight: 600, fontSize: "0.82rem",
                  textDecoration: "none", transition: "all 0.15s ease",
                }}
                onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-primary)"; e.currentTarget.style.color = "#fff"; }}
                onMouseLeave={(e) => { e.currentTarget.style.background = "var(--c-primary-alpha)"; e.currentTarget.style.color = "var(--c-primary)"; }}
              >
                Edit Profile
              </Link>
            </div>
          </div>

          {/* THEME PREVIEW CARD */}
          <div className="section-card">
            <div className="section-card-header">
              <span className="section-card-title">
                <FaPalette style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                Active Theme
              </span>
            </div>
            <div style={{ padding: "1.25rem" }}>
              {/* Big preview */}
              <div style={{
                borderRadius: "var(--r-md)", overflow: "hidden",
                border: `2px solid ${activeThemeData.preview.dot}44`,
                boxShadow: `0 4px 20px ${activeThemeData.preview.dot}22`,
                marginBottom: "1rem",
              }}>
                <div style={{ display: "flex", height: 100 }}>
                  <div style={{
                    width: "30%",
                    backgroundImage: `linear-gradient(180deg, ${activeThemeData.preview.from}, ${activeThemeData.preview.to})`,
                    padding: "10px 6px", display: "flex", flexDirection: "column", gap: 5, alignItems: "center",
                  }}>
                    <div style={{ width: 20, height: 20, borderRadius: 5, background: "rgba(255,255,255,0.3)" }} />
                    {[1, 0.6, 0.6, 0.45, 0.35].map((op, i) => (
                      <div key={i} style={{ height: 5, width: "88%", borderRadius: 3, background: `rgba(255,255,255,${op})` }} />
                    ))}
                  </div>
                  <div style={{ flex: 1, background: activeThemeData.preview.bg, padding: "10px 9px", display: "flex", flexDirection: "column", gap: 4 }}>
                    <div style={{ height: 7, borderRadius: 3, background: "rgba(0,0,0,0.1)", width: "85%" }} />
                    <div style={{ display: "flex", gap: 4, marginTop: 2 }}>
                      {[activeThemeData.preview.dot, "#10b981", "#f59e0b"].map((c, i) => (
                        <div key={i} style={{ flex: 1, height: 22, borderRadius: 4, background: `${c}22`, border: `1px solid ${c}44` }} />
                      ))}
                    </div>
                    {[80, 65, 55].map((w, i) => (
                      <div key={i} style={{ height: 5, borderRadius: 3, background: "rgba(0,0,0,0.07)", width: `${w}%` }} />
                    ))}
                  </div>
                </div>
              </div>

              <div style={{
                display: "flex", alignItems: "center", gap: "0.65rem",
                padding: "0.65rem 0.85rem",
                background: `${activeThemeData.preview.dot}0d`,
                borderRadius: "var(--r-sm)",
                border: `1px solid ${activeThemeData.preview.dot}33`,
              }}>
                <div style={{
                  width: 10, height: 10, borderRadius: "50%", flexShrink: 0,
                  backgroundImage: `linear-gradient(135deg, ${activeThemeData.preview.from}, ${activeThemeData.preview.to})`,
                }} />
                <div>
                  <div style={{ fontSize: "0.8rem", fontWeight: 700, color: activeThemeData.preview.dot }}>
                    {activeThemeData.name}
                  </div>
                  <div style={{ fontSize: "0.7rem", color: "var(--c-text-3)" }}>
                    {activeThemeData.desc}
                    {activeThemeData.dark ? " · Always dark" : ""}
                  </div>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
