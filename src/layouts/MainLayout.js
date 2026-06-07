import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Header from "../components/layout/Header";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { FaBars, FaFileAlt, FaPlus } from "react-icons/fa";

const HIDE_FAB_ON = ["/documents/upload"];

export default function MainLayout({ children }) {
  const [open, setOpen] = useState(false);
  const { user } = useAuth();
  const { layoutDesign = "classic", colorTheme } = useTheme();
  const location = useLocation();
  const isBold    = layoutDesign === "bold";
  const isMinimal = layoutDesign === "minimal";

  const canUpload = !user?.business_id
    ? true
    : user?.role === "admin" || user?.permission?.document_create;

  const showFab = canUpload && !HIDE_FAB_ON.includes(location.pathname);

  return (
    <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}>

      {/* ── MOBILE TOP BAR ── */}
      <div className="d-lg-none mobile-topbar" style={isBold ? {
        background: "var(--sidebar-grad)",
        borderBottom: "2px solid var(--c-primary)",
      } : {}}>
        <div className="mobile-topbar-brand">
          <FaFileAlt style={{ color: "#ffffff" }} />
          {!isMinimal && "DocuVault"}
        </div>
        <button className="mobile-menu-btn" onClick={() => setOpen(true)}>
          <FaBars size={15} />
        </button>
      </div>

      {/* ── SIDEBAR DESKTOP ── */}
      <div className="d-none d-lg-block">
        <Sidebar />
      </div>

      {/* ── SIDEBAR MOBILE OVERLAY ── */}
      {open && (
        <div
          style={{
            position: "fixed", inset: 0, zIndex: 1000,
            background: "rgba(0,0,0,0.65)",
            backdropFilter: "blur(3px)",
          }}
          onClick={() => setOpen(false)}
        >
          <div onClick={(e) => e.stopPropagation()}>
            <Sidebar onClose={() => setOpen(false)} />
          </div>
        </div>
      )}

      {/* ── MAIN CONTENT ── */}
      <div
        className="sidebar-space"
        style={{ flex: 1, display: "flex", flexDirection: "column" }}
      >
        <div className="p-3 p-lg-4" style={{ flex: 1 }}>
          <Header />
          <div className="fade-in">
            {children}
          </div>
        </div>
        <Footer />
      </div>

      {/* ── FLOATING NEW DOCUMENT BUTTON ── */}
      {showFab && (
        <Link
          to="/documents/upload"
          title="New Document"
          style={{
            position: "fixed",
            bottom: "1.75rem",
            right: "1.75rem",
            zIndex: 500,
            width: 52,
            height: 52,
            borderRadius: "50%",
            background: "var(--sidebar-grad, linear-gradient(135deg, var(--c-primary), var(--c-primary-dark)))",
            color: "#fff",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: "1.1rem",
            textDecoration: "none",
            boxShadow: "0 6px 20px rgba(99,102,241,0.45)",
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.transform = "scale(1.1) translateY(-2px)";
            e.currentTarget.style.boxShadow = "0 10px 28px rgba(99,102,241,0.55)";
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.transform = "none";
            e.currentTarget.style.boxShadow = "0 6px 20px rgba(99,102,241,0.45)";
          }}
        >
          <FaPlus />
        </Link>
      )}

    </div>
  );
}
