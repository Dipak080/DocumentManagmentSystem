export default function Footer() {
  return (
    <footer style={{
      textAlign: "center",
      padding: "1rem 1.5rem",
      borderTop: "1px solid var(--c-border)",
      fontSize: "0.75rem",
      color: "var(--c-text-3)",
      background: "var(--c-surface)",
    }}>
      © {new Date().getFullYear()} DocuVault — Document Management System
    </footer>
  );
}
