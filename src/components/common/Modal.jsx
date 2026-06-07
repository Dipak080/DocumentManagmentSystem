import { FaTimes } from "react-icons/fa";

export default function Modal({ title, subtitle, icon, onClose, footer, children }) {
  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>

        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            {icon && <div style={{ fontSize: "1rem" }}>{icon}</div>}
            <div>
              <div className="modal-title">{title}</div>
              {subtitle && (
                <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)", marginTop: 1 }}>
                  {subtitle}
                </div>
              )}
            </div>
          </div>
          <button className="modal-close" onClick={onClose}>
            <FaTimes />
          </button>
        </div>

        <div className="modal-body">{children}</div>

        {footer && <div className="modal-footer">{footer}</div>}
      </div>
    </div>
  );
}
