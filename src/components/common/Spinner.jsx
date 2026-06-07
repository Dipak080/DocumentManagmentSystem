import { FaSpinner } from "react-icons/fa";

export default function Spinner({ size = "1.2rem", text = "" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "0.5rem",
        padding: "2.5rem",
        color: "var(--c-text-3)",
      }}
    >
      <FaSpinner className="spin" style={{ fontSize: size }} />
      {text && <span style={{ fontSize: "0.85rem" }}>{text}</span>}
    </div>
  );
}
