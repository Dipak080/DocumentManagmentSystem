import { FaExclamationTriangle, FaTrashAlt, FaTimes } from "react-icons/fa";

export default function ConfirmModal({
  title       = "Are you sure?",
  message     = "This action cannot be undone.",
  confirmLabel = "Delete",
  confirmColor = "#ef4444",
  icon,
  onConfirm,
  onClose,
}) {
  return (
    <div
      style={{
        position: "fixed", inset: 0, zIndex: 9999,
        background: "rgba(0,0,0,0.55)", backdropFilter: "blur(6px)",
        display: "flex", alignItems: "center", justifyContent: "center",
        padding: "1.5rem", animation: "fadeIn 0.18s ease",
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "var(--c-surface)",
          border: "1.5px solid var(--c-border-hover)",
          borderRadius: "var(--r-xl)",
          padding: "2rem",
          width: "100%", maxWidth: 380,
          textAlign: "center",
          boxShadow: "var(--shadow-lg)",
          animation: "slideUp 0.22s ease",
        }}
      >
        {/* ICON */}
        <div style={{
          width: 56, height: 56, borderRadius: "50%",
          background: `${confirmColor}18`,
          border: `2px solid ${confirmColor}33`,
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 1.1rem",
          fontSize: "1.4rem", color: confirmColor,
        }}>
          {icon || <FaExclamationTriangle />}
        </div>

        <h5 style={{ margin: "0 0 0.4rem", fontWeight: 800, fontSize: "1.05rem", color: "var(--c-text)" }}>
          {title}
        </h5>
        <p style={{ margin: "0 0 1.6rem", fontSize: "0.83rem", color: "var(--c-text-3)", lineHeight: 1.55 }}>
          {message}
        </p>

        <div style={{ display: "flex", gap: "0.65rem" }}>
          <button
            onClick={onClose}
            style={{
              flex: 1, padding: "0.6rem",
              background: "var(--c-surface-2)",
              border: "1.5px solid var(--c-border-hover)",
              borderRadius: "var(--r-sm)", color: "var(--c-text-2)",
              fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-hover)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.background = "var(--c-surface-2)"; }}
          >
            <FaTimes style={{ fontSize: "0.8rem" }} /> Cancel
          </button>
          <button
            onClick={() => { onConfirm(); onClose(); }}
            style={{
              flex: 1, padding: "0.6rem",
              background: `linear-gradient(135deg, ${confirmColor}, ${confirmColor}cc)`,
              border: "none",
              borderRadius: "var(--r-sm)", color: "#fff",
              fontSize: "0.875rem", fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", justifyContent: "center", gap: "0.4rem",
              boxShadow: `0 4px 14px ${confirmColor}44`,
              transition: "all 0.15s ease",
            }}
            onMouseEnter={(e) => { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={(e) => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "none"; }}
          >
            <FaTrashAlt style={{ fontSize: "0.8rem" }} /> {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
