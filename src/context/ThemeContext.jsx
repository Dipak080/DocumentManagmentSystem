import { createContext, useContext, useEffect, useState } from "react";

// ─── 5 COMPLETE DESIGN THEMES ───────────────────────────────────────────────
export const COLOR_THEMES = {
  violet: {
    name: "Violet Dream",
    desc: "Classic indigo & purple",
    preview: { from: "#4f46e5", to: "#a855f7", bg: "#f0f4ff", dot: "#6366f1" },
    primary: "#6366f1", primaryDark: "#4f46e5", r: 99, g: 102, b: 241,
    sidebar: "linear-gradient(180deg, #4f46e5 0%, #7c3aed 55%, #a855f7 100%)",
    login:   "linear-gradient(135deg, #667eea 0%, #764ba2 50%, #f093fb 100%)",
    bg: "#f0f4ff", surface: "#ffffff", surface2: "#f8faff", hover: "#eef2ff",
    border: "rgba(99,102,241,0.1)", borderHover: "rgba(99,102,241,0.22)",
    text: "#1e1b4b", text2: "#4b5563", text3: "#9ca3af",
    dark: false,
  },
  ocean: {
    name: "Ocean Breeze",
    desc: "Cool blues & sky tones",
    preview: { from: "#0c4a6e", to: "#38bdf8", bg: "#f0f9ff", dot: "#0284c7" },
    primary: "#0284c7", primaryDark: "#0369a1", r: 2, g: 132, b: 199,
    sidebar: "linear-gradient(180deg, #0c4a6e 0%, #0284c7 55%, #38bdf8 100%)",
    login:   "linear-gradient(135deg, #0c4a6e 0%, #0284c7 50%, #7dd3fc 100%)",
    bg: "#f0f9ff", surface: "#ffffff", surface2: "#f0f8ff", hover: "#e0f2fe",
    border: "rgba(2,132,199,0.12)", borderHover: "rgba(2,132,199,0.28)",
    text: "#0c2a3a", text2: "#334155", text3: "#94a3b8",
    dark: false,
  },
  forest: {
    name: "Forest Grove",
    desc: "Natural greens & earth",
    preview: { from: "#064e3b", to: "#34d399", bg: "#f0fdf4", dot: "#059669" },
    primary: "#059669", primaryDark: "#047857", r: 5, g: 150, b: 105,
    sidebar: "linear-gradient(180deg, #064e3b 0%, #059669 55%, #34d399 100%)",
    login:   "linear-gradient(135deg, #064e3b 0%, #059669 50%, #6ee7b7 100%)",
    bg: "#f0fdf4", surface: "#ffffff", surface2: "#f0fdf6", hover: "#dcfce7",
    border: "rgba(5,150,105,0.12)", borderHover: "rgba(5,150,105,0.28)",
    text: "#052e16", text2: "#374151", text3: "#6b7280",
    dark: false,
  },
  sunset: {
    name: "Sunset Glow",
    desc: "Warm orange & rose",
    preview: { from: "#9a3412", to: "#fb923c", bg: "#fff7ed", dot: "#ea580c" },
    primary: "#ea580c", primaryDark: "#c2410c", r: 234, g: 88, b: 12,
    sidebar: "linear-gradient(180deg, #9a3412 0%, #ea580c 55%, #fb923c 100%)",
    login:   "linear-gradient(135deg, #7c2d12 0%, #ea580c 50%, #fdba74 100%)",
    bg: "#fff7ed", surface: "#ffffff", surface2: "#fffbf5", hover: "#ffedd5",
    border: "rgba(234,88,12,0.12)", borderHover: "rgba(234,88,12,0.28)",
    text: "#431407", text2: "#44403c", text3: "#a8a29e",
    dark: false,
  },
  midnight: {
    name: "Midnight Pro",
    desc: "Dark navy, sleek & bold",
    preview: { from: "#0f0f23", to: "#312e81", bg: "#0f172a", dot: "#818cf8" },
    primary: "#818cf8", primaryDark: "#6366f1", r: 129, g: 140, b: 248,
    sidebar: "linear-gradient(180deg, #0f0f23 0%, #1a1a3e 55%, #312e81 100%)",
    login:   "linear-gradient(135deg, #0f0f23 0%, #1a1a3e 50%, #4338ca 100%)",
    bg: "#0f172a", surface: "#1e293b", surface2: "#162032", hover: "#1e2d40",
    border: "rgba(255,255,255,0.07)", borderHover: "rgba(255,255,255,0.14)",
    text: "#e2e8f0", text2: "#94a3b8", text3: "#4d6a8a",
    dark: true,
  },
};

// ─── 5 LAYOUT DESIGNS (sidebar + navbar structure) ──────────────────────────
export const LAYOUT_DESIGNS = {
  classic: {
    name: "Classic",
    desc: "Gradient sidebar flush to edge, flat white header",
    sidebarW: "260px",
  },
  floating: {
    name: "Floating",
    desc: "Detached rounded sidebar, elevated header card",
    sidebarW: "268px",
  },
  glass: {
    name: "Glassmorphism",
    desc: "Frosted glass sidebar and header with blur",
    sidebarW: "260px",
  },
  bold: {
    name: "Bold",
    desc: "Solid dark sidebar with accent strip, colored header",
    sidebarW: "272px",
  },
  minimal: {
    name: "Minimal",
    desc: "Icon-only narrow sidebar, borderless clean header",
    sidebarW: "68px",
  },
};

// Kept for any legacy imports
export const ACCENTS = {
  indigo:  { label: "Indigo",  swatch: "#6366f1", primary: "#6366f1", dark: "#4f46e5", r: 99,  g: 102, b: 241, sidebar: "linear-gradient(180deg,#4f46e5 0%,#7c3aed 55%,#a855f7 100%)", login: "linear-gradient(135deg,#667eea 0%,#764ba2 50%,#f093fb 100%)" },
  blue:    { label: "Blue",    swatch: "#3b82f6", primary: "#3b82f6", dark: "#2563eb", r: 59,  g: 130, b: 246, sidebar: "linear-gradient(180deg,#1e40af 0%,#2563eb 55%,#3b82f6 100%)", login: "linear-gradient(135deg,#1e40af 0%,#2563eb 50%,#60a5fa 100%)" },
  violet:  { label: "Violet",  swatch: "#8b5cf6", primary: "#8b5cf6", dark: "#7c3aed", r: 139, g: 92,  b: 246, sidebar: "linear-gradient(180deg,#6d28d9 0%,#7c3aed 55%,#a78bfa 100%)", login: "linear-gradient(135deg,#4c1d95 0%,#7c3aed 50%,#c4b5fd 100%)" },
  rose:    { label: "Rose",    swatch: "#f43f5e", primary: "#f43f5e", dark: "#e11d48", r: 244, g: 63,  b: 94,  sidebar: "linear-gradient(180deg,#9f1239 0%,#e11d48 55%,#fb7185 100%)", login: "linear-gradient(135deg,#9f1239 0%,#e11d48 50%,#fda4af 100%)" },
  emerald: { label: "Emerald", swatch: "#10b981", primary: "#10b981", dark: "#059669", r: 16,  g: 185, b: 129, sidebar: "linear-gradient(180deg,#065f46 0%,#059669 55%,#34d399 100%)", login: "linear-gradient(135deg,#064e3b 0%,#059669 50%,#6ee7b7 100%)" },
  orange:  { label: "Orange",  swatch: "#f97316", primary: "#f97316", dark: "#ea580c", r: 249, g: 115, b: 22,  sidebar: "linear-gradient(180deg,#9a3412 0%,#ea580c 55%,#fb923c 100%)", login: "linear-gradient(135deg,#7c2d12 0%,#ea580c 50%,#fdba74 100%)" },
};

const ThemeContext = createContext({});
export const useTheme = () => useContext(ThemeContext);

export default function ThemeProvider({ children }) {
  const [theme,        setThemeState]        = useState(() => localStorage.getItem("dms_theme")         || "light");
  const [accent,       setAccentState]       = useState(() => localStorage.getItem("dms_accent")        || "indigo");
  const [compact,      setCompactState]      = useState(() => localStorage.getItem("dms_compact")       === "true");
  const [colorTheme,   setColorThemeState]   = useState(() => localStorage.getItem("dms_color_theme")   || "violet");
  const [layoutDesign, setLayoutDesignState] = useState(() => localStorage.getItem("dms_layout_design") || "classic");

  const applyTheme = (t, _a, c, ct, ld) => {
    const root = document.documentElement;
    const td   = COLOR_THEMES[ct] || COLOR_THEMES.violet;
    const sw   = LAYOUT_DESIGNS[ld]?.sidebarW || "260px";
    root.style.setProperty("--sidebar-w",   sw);
    root.style.setProperty("--c-primary-r", String(td.r));
    root.style.setProperty("--c-primary-g", String(td.g));
    root.style.setProperty("--c-primary-b", String(td.b));

    // Resolve actual light/dark mode
    const actual = td.dark
      ? "dark"
      : t === "system"
        ? (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light")
        : t;

    // ── Primary & sidebar always from color theme ──
    root.style.setProperty("--c-primary",       td.primary);
    root.style.setProperty("--c-primary-dark",  td.primaryDark);
    root.style.setProperty("--c-primary-alpha", `rgba(${td.r},${td.g},${td.b},0.1)`);
    root.style.setProperty("--sidebar-grad",    td.sidebar);
    root.style.setProperty("--login-grad",      td.login);

    // ── Surfaces & text ──
    if (actual === "dark" && !td.dark) {
      // User toggled dark mode on a light color theme → use generic dark surfaces
      root.style.setProperty("--c-bg",           "#060c18");
      root.style.setProperty("--c-surface",      "#0d1729");
      root.style.setProperty("--c-surface-2",    "#111f35");
      root.style.setProperty("--c-hover",        "#162540");
      root.style.setProperty("--c-border",       "rgba(255,255,255,0.07)");
      root.style.setProperty("--c-border-hover", "rgba(255,255,255,0.14)");
      root.style.setProperty("--c-text",         "#e2e8f0");
      root.style.setProperty("--c-text-2",       "#94a3b8");
      root.style.setProperty("--c-text-3",       "#4d6a8a");
      root.style.setProperty("--shadow-sm", "0 1px 6px rgba(0,0,0,0.3)");
      root.style.setProperty("--shadow-md", "0 4px 20px rgba(0,0,0,0.45)");
      root.style.setProperty("--shadow-lg", "0 8px 40px rgba(0,0,0,0.6)");
    } else {
      // Color theme's own surfaces (both midnight and all light themes in light mode)
      root.style.setProperty("--c-bg",           td.bg);
      root.style.setProperty("--c-surface",      td.surface);
      root.style.setProperty("--c-surface-2",    td.surface2);
      root.style.setProperty("--c-hover",        td.hover);
      root.style.setProperty("--c-border",       td.border);
      root.style.setProperty("--c-border-hover", td.borderHover);
      root.style.setProperty("--c-text",         td.text);
      root.style.setProperty("--c-text-2",       td.text2);
      root.style.setProperty("--c-text-3",       td.text3);
      if (actual === "dark") {
        root.style.setProperty("--shadow-sm", "0 1px 6px rgba(0,0,0,0.35)");
        root.style.setProperty("--shadow-md", "0 4px 20px rgba(0,0,0,0.5)");
        root.style.setProperty("--shadow-lg", "0 8px 40px rgba(0,0,0,0.65)");
      } else {
        root.style.setProperty("--shadow-sm", `0 1px 6px rgba(${td.r},${td.g},${td.b},0.08)`);
        root.style.setProperty("--shadow-md", `0 4px 20px rgba(${td.r},${td.g},${td.b},0.14)`);
        root.style.setProperty("--shadow-lg", `0 8px 40px rgba(${td.r},${td.g},${td.b},0.18)`);
      }
    }

    root.setAttribute("data-theme",   actual);
    root.setAttribute("data-compact", c ? "true" : "false");
    root.setAttribute("data-layout",  ld || "classic");
  };

  useEffect(() => {
    applyTheme(theme, accent, compact, colorTheme, layoutDesign);

    if (!COLOR_THEMES[colorTheme]?.dark && theme === "system") {
      const mq      = window.matchMedia("(prefers-color-scheme: dark)");
      const handler = () => applyTheme("system", accent, compact, colorTheme, layoutDesign);
      mq.addEventListener("change", handler);
      return () => mq.removeEventListener("change", handler);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, accent, compact, colorTheme, layoutDesign]);

  const setTheme        = (v) => { localStorage.setItem("dms_theme",         v); setThemeState(v); };
  const setAccent       = (v) => { localStorage.setItem("dms_accent",        v); setAccentState(v); };
  const setCompact      = (v) => { localStorage.setItem("dms_compact",       v); setCompactState(v); };
  const setColorTheme   = (v) => { localStorage.setItem("dms_color_theme",   v); setColorThemeState(v); };
  const setLayoutDesign = (v) => { localStorage.setItem("dms_layout_design", v); setLayoutDesignState(v); };

  return (
    <ThemeContext.Provider value={{
      theme, setTheme,
      accent, setAccent,
      compact, setCompact,
      colorTheme, setColorTheme,
      layoutDesign, setLayoutDesign,
      ACCENTS, COLOR_THEMES, LAYOUT_DESIGNS,
    }}>
      {children}
    </ThemeContext.Provider>
  );
}
