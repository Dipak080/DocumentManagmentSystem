import { useEffect, useRef, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/api";
import { toast } from "react-toastify";
import {
  FaFileAlt, FaExclamationTriangle, FaTimesCircle, FaCheckCircle,
  FaCalendarAlt, FaRedo, FaTimes, FaCloudUploadAlt, FaSpinner,
  FaBell, FaFilePdf, FaFileWord, FaFileImage, FaFileExcel,
  FaUsers, FaDatabase, FaBuilding, FaArrowRight
} from "react-icons/fa";

function getFileIcon(fileName) {
  const ext = (fileName || "").split(".").pop().toLowerCase();
  if (ext === "pdf")                         return { icon: <FaFilePdf />,   color: "#ef4444" };
  if (["doc","docx"].includes(ext))          return { icon: <FaFileWord />,  color: "#3b82f6" };
  if (["xls","xlsx","csv"].includes(ext))    return { icon: <FaFileExcel />, color: "#22c55e" };
  if (["png","jpg","jpeg","gif","webp"].includes(ext)) return { icon: <FaFileImage />, color: "#f59e0b" };
  return { icon: <FaFileAlt />, color: "#94a3b8" };
}

function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / (1000 * 60 * 60 * 24));
}

function getDaysBadgeClass(days) {
  if (days < 0)  return "days-expired";
  if (days <= 1) return "days-critical";
  if (days <= 3) return "days-warning";
  return "days-info";
}

function getDaysLabel(days) {
  if (days < 0)  return `Expired ${Math.abs(days)}d ago`;
  if (days === 0) return "Expires today";
  if (days === 1) return "Expires tomorrow";
  return `${days} days left`;
}

function RenewModal({ doc, onClose, onRenewed }) {
  const fileRef = useRef();
  const [newDate, setNewDate]   = useState("");
  const [file, setFile]         = useState(null);
  const [loading, setLoading]   = useState(false);

  const handleRenew = async () => {
    if (!newDate) return toast.error("Please select the new expiry date");
    try {
      setLoading(true);
      const fd = new FormData();
      fd.append("next_expiry_date", newDate);
      fd.append("status", "renewed");
      if (file) fd.append("file", file);

      await API.post(`/documents/${doc.id}/renew`, fd);
      toast.success("Document marked as renewed!");
      onRenewed();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Renewal failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const today = new Date().toISOString().split("T")[0];
  const { icon, color } = getFileIcon(doc.file_name);

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-box" onClick={(e) => e.stopPropagation()}>

        <div className="modal-header">
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: `${color}18`, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.9rem" }}>
              {icon}
            </div>
            <div>
              <div className="modal-title">Renew Document</div>
              <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)", marginTop: 1 }}>{doc.title}</div>
            </div>
          </div>
          <button className="modal-close" onClick={onClose}><FaTimes /></button>
        </div>

        <div className="modal-body">

          <div style={{ marginBottom: "1.1rem" }}>
            <label className="form-label">
              <FaCalendarAlt style={{ marginRight: 6, opacity: 0.7 }} />
              New Expiry Date
            </label>
            <input
              type="date"
              className="form-control"
              min={today}
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
            />
            <p style={{ fontSize: "0.74rem", color: "var(--c-text-3)", margin: "5px 0 0" }}>
              Current expiry: {doc.expiry_date
                ? new Date(doc.expiry_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                : "—"}
            </p>
          </div>

          <div>
            <label className="form-label">
              <FaCloudUploadAlt style={{ marginRight: 6, opacity: 0.7 }} />
              Replace Document File <span style={{ color: "var(--c-text-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
            </label>
            <div
              className="upload-zone"
              style={{ padding: "1.4rem 1rem" }}
              onClick={() => fileRef.current.click()}
            >
              <input
                ref={fileRef}
                type="file"
                style={{ display: "none" }}
                onChange={(e) => setFile(e.target.files[0])}
              />
              {file ? (
                <div>
                  <FaCheckCircle style={{ fontSize: "1.4rem", color: "var(--c-success)", marginBottom: 6 }} />
                  <p className="upload-zone-label" style={{ color: "var(--c-success)", fontWeight: 600, fontSize: "0.82rem" }}>{file.name}</p>
                  <p className="upload-zone-hint">{(file.size / 1024).toFixed(1)} KB — click to change</p>
                </div>
              ) : (
                <div>
                  <FaCloudUploadAlt style={{ fontSize: "1.5rem", color: "var(--c-text-3)", marginBottom: 6 }} />
                  <p className="upload-zone-label" style={{ fontSize: "0.82rem" }}>Click to upload new file</p>
                  <p className="upload-zone-hint">PDF, Word, Excel, Image — max 50 MB</p>
                </div>
              )}
            </div>
          </div>

        </div>

        <div className="modal-footer">
          <button className="btn btn-outline-light btn-sm" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-success btn-sm d-flex align-items-center gap-2"
            onClick={handleRenew}
            disabled={loading}
          >
            {loading ? <><FaSpinner className="spin" /> Processing…</> : <><FaRedo style={{ fontSize: "0.75rem" }} /> Mark as Renewed</>}
          </button>
        </div>

      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [stats,        setStats]        = useState(null);
  const [expiring,     setExpiring]     = useState([]);
  const [loadingStats, setLoadingStats] = useState(true);
  const [renewDoc,     setRenewDoc]     = useState(null);

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 18) return "Good afternoon";
    return "Good evening";
  };

  const fetchDashboard = async () => {
    try {
      setLoadingStats(true);
      const [statsRes, docsRes] = await Promise.all([
        API.get("/dashboard/stats").catch(() => ({ data: null })),
        API.get("/documents?expiring=7"),
      ]);
      if (statsRes.data) setStats(statsRes.data);
      const docs = Array.isArray(docsRes.data)
        ? docsRes.data
        : docsRes.data?.data || [];
      const filtered = docs.filter((d) => {
        const days = daysUntil(d.expiry_date);
        return days !== null && days <= 7;
      });
      filtered.sort((a, b) => new Date(a.expiry_date) - new Date(b.expiry_date));
      setExpiring(filtered);
    } catch {
      // Silently fail — API may not have /dashboard/stats yet
    } finally {
      setLoadingStats(false);
    }
  };

  useEffect(() => { fetchDashboard(); }, []);

  const planName = (user?.plan?.name || user?.plan || "Free").toLowerCase();

  const STAT_ITEMS = [
    {
      label: "Total Documents",
      value: stats?.total_documents ?? "—",
      icon: <FaFileAlt />,
      bg: "var(--c-primary-alpha)",
      color: "var(--c-primary)",
    },
    {
      label: "Expiring (7 days)",
      value: stats?.expiring_soon ?? expiring.length,
      icon: <FaExclamationTriangle />,
      bg: "var(--c-warning-alpha)",
      color: "var(--c-warning)",
    },
    {
      label: "Expired",
      value: stats?.expired ?? expiring.filter((d) => daysUntil(d.expiry_date) < 0).length,
      icon: <FaTimesCircle />,
      bg: "var(--c-danger-alpha)",
      color: "var(--c-danger)",
    },
    ...(user?.business_id ? [{
      label: "Team Members",
      value: stats?.team_members ?? "—",
      icon: <FaUsers />,
      bg: "var(--c-success-alpha)",
      color: "var(--c-success)",
    }] : []),
  ];

  const expired  = expiring.filter((d) => daysUntil(d.expiry_date) < 0);
  const today    = expiring.filter((d) => daysUntil(d.expiry_date) === 0);
  const oneDay   = expiring.filter((d) => daysUntil(d.expiry_date) === 1);
  const threeDays = expiring.filter((d) => { const d2 = daysUntil(d.expiry_date); return d2 >= 2 && d2 <= 3; });
  const sevenDays = expiring.filter((d) => { const d2 = daysUntil(d.expiry_date); return d2 >= 4 && d2 <= 7; });

  return (
    <div>

      {/* WELCOME BANNER */}
      <div style={{
        background: "linear-gradient(135deg, #6366f1 0%, #8b5cf6 50%, #a855f7 100%)",
        border: "none",
        borderRadius: "var(--r-lg)",
        padding: "1.4rem 1.6rem",
        marginBottom: "1.5rem",
        display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: "1rem",
        boxShadow: "0 8px 32px rgba(99,102,241,0.3)",
        position: "relative", overflow: "hidden",
      }}>
        <div>
          <h2 style={{ margin: 0, fontSize: "1.3rem", fontWeight: 800, color: "#ffffff" }}>
            {greeting()}, {user?.name?.split(" ")[0] || "there"} 👋
          </h2>
          <p style={{ margin: "4px 0 0", fontSize: "0.82rem", color: "rgba(255,255,255,0.75)" }}>
            Here's what needs your attention today.
          </p>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexWrap: "wrap" }}>
          {expiring.length > 0 && (
            <div style={{
              display: "flex", alignItems: "center", gap: "0.4rem",
              fontSize: "0.75rem", color: "#ffffff",
              background: "rgba(255,255,255,0.15)", border: "1px solid rgba(255,255,255,0.25)",
              borderRadius: "var(--r-sm)", padding: "5px 12px",
            }}>
              <FaBell style={{ fontSize: "0.7rem" }} />
              {expiring.length} document{expiring.length !== 1 ? "s" : ""} need attention
            </div>
          )}
          <div style={{
            fontSize: "0.75rem", color: "rgba(255,255,255,0.8)",
            background: "rgba(255,255,255,0.12)", border: "1px solid rgba(255,255,255,0.2)",
            borderRadius: "var(--r-sm)", padding: "5px 12px",
          }}>
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </div>
        </div>
      </div>

      {/* NOTIFICATION BANNERS */}
      {expired.length > 0 && (
        <div className="alert-banner alert-danger" style={{ marginBottom: "0.5rem" }}>
          <FaTimesCircle className="alert-banner-icon" />
          <div>
            <div className="alert-banner-title">{expired.length} Document{expired.length !== 1 ? "s" : ""} Expired</div>
            <p className="alert-banner-desc">These documents have passed their expiry date and require immediate renewal.</p>
          </div>
        </div>
      )}
      {today.length > 0 && (
        <div className="alert-banner alert-danger" style={{ marginBottom: "0.5rem" }}>
          <FaExclamationTriangle className="alert-banner-icon" />
          <div>
            <div className="alert-banner-title">{today.length} Document{today.length !== 1 ? "s" : ""} Expire Today</div>
            <p className="alert-banner-desc">Act now to renew these documents before they expire.</p>
          </div>
        </div>
      )}
      {oneDay.length > 0 && (
        <div className="alert-banner alert-warning" style={{ marginBottom: "0.5rem" }}>
          <FaExclamationTriangle className="alert-banner-icon" />
          <div>
            <div className="alert-banner-title">{oneDay.length} Document{oneDay.length !== 1 ? "s" : ""} Expire Tomorrow</div>
            <p className="alert-banner-desc">These documents expire in 1 day. Renew them now to avoid disruption.</p>
          </div>
        </div>
      )}
      {threeDays.length > 0 && (
        <div className="alert-banner alert-warning" style={{ marginBottom: "0.5rem" }}>
          <FaBell className="alert-banner-icon" />
          <div>
            <div className="alert-banner-title">{threeDays.length} Document{threeDays.length !== 1 ? "s" : ""} Expiring in 2–3 Days</div>
            <p className="alert-banner-desc">Schedule renewal for these documents this week.</p>
          </div>
        </div>
      )}
      {sevenDays.length > 0 && (
        <div className="alert-banner alert-info" style={{ marginBottom: "0.5rem" }}>
          <FaBell className="alert-banner-icon" />
          <div>
            <div className="alert-banner-title">{sevenDays.length} Document{sevenDays.length !== 1 ? "s" : ""} Expiring This Week</div>
            <p className="alert-banner-desc">These documents expire within 7 days. Plan your renewals ahead.</p>
          </div>
        </div>
      )}
      {expiring.length > 0 && <div style={{ marginBottom: "1.5rem" }} />}

      {/* STATS GRID */}
      <div className="row g-3" style={{ marginBottom: "1.5rem" }}>
        {STAT_ITEMS.map((item, i) => (
          <div className={`col-6 col-lg-${user?.business_id ? "3" : "4"}`} key={i}>
            <div className="quick-stat">
              <div className="quick-stat-icon" style={{ background: item.bg, color: item.color }}>
                {item.icon}
              </div>
              <div>
                <div className="quick-stat-value">{item.value}</div>
                <div className="quick-stat-label">{item.label}</div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* EXPIRING DOCUMENTS LIST */}
      {expiring.length > 0 && (
        <div className="section-card">
          <div className="section-card-header">
            <span className="section-card-title">
              <FaBell style={{ marginRight: 8, color: "var(--c-warning)", fontSize: "0.85rem" }} />
              Documents Requiring Attention
            </span>
            <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
              {expiring.length} document{expiring.length !== 1 ? "s" : ""}
            </span>
          </div>

          <div style={{ padding: "0.75rem" }}>
            {expiring.map((doc) => {
              const days = daysUntil(doc.expiry_date);
              const { icon, color } = getFileIcon(doc.file_name);
              return (
                <div className="renewal-card" key={doc.id} style={{ marginBottom: "0.5rem" }}>
                  <div className="renewal-card-info">
                    <div className="renewal-card-icon" style={{ background: `${color}18`, color }}>
                      {icon}
                    </div>
                    <div style={{ minWidth: 0 }}>
                      <div className="renewal-card-title">{doc.title}</div>
                      <div className="renewal-card-sub">
                        {doc.category?.name && <span style={{ marginRight: 8 }}>{doc.category.name}</span>}
                        {doc.expiry_date && (
                          <span>
                            <FaCalendarAlt style={{ fontSize: "0.65rem", marginRight: 3, opacity: 0.6 }} />
                            {new Date(doc.expiry_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", flexShrink: 0 }}>
                    <span className={`renewal-card-days ${getDaysBadgeClass(days)}`}>
                      {getDaysLabel(days)}
                    </span>
                    <button
                      className="btn btn-sm d-flex align-items-center gap-1"
                      onClick={() => setRenewDoc(doc)}
                      style={{
                        background: "var(--c-success-alpha)",
                        border: "1px solid rgba(34,197,94,0.25)",
                        color: "var(--c-success)",
                        fontSize: "0.78rem",
                        padding: "0.3rem 0.8rem",
                      }}
                    >
                      <FaRedo style={{ fontSize: "0.65rem" }} /> Renew
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* EMPTY DASHBOARD STATE */}
      {!loadingStats && expiring.length === 0 && (
        <div className="section-card">
          <div style={{ textAlign: "center", padding: "3rem 1rem" }}>
            <FaCheckCircle style={{ fontSize: "2.8rem", color: "var(--c-success)", opacity: 0.6, marginBottom: "1rem" }} />
            <h6 style={{ color: "var(--c-text-2)", fontWeight: 600, marginBottom: "0.3rem" }}>All documents are up to date</h6>
            <p style={{ color: "var(--c-text-3)", fontSize: "0.83rem", margin: 0 }}>
              No documents require renewal in the next 7 days.
            </p>
          </div>
        </div>
      )}

      {/* PLAN USAGE CARD */}
      {user?.plan && (
        <div className="section-card" style={{ marginTop: "1.25rem" }}>
          <div className="section-card-header">
            <span className="section-card-title">
              <FaDatabase style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
              Plan Usage
            </span>
            <a href="/upgrade" style={{ fontSize: "0.78rem", color: "var(--c-primary)", display: "flex", alignItems: "center", gap: 4, textDecoration: "none" }}>
              Upgrade <FaArrowRight style={{ fontSize: "0.65rem" }} />
            </a>
          </div>
          <div style={{ padding: "1.1rem 1.25rem" }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
              <span style={{ fontSize: "0.82rem", color: "var(--c-text-2)" }}>
                Documents used
              </span>
              <span style={{ fontSize: "0.82rem", color: "var(--c-text-3)" }}>
                {stats?.total_documents ?? "—"} / {user?.plan?.document_limit ?? "∞"}
              </span>
            </div>
            {user?.plan?.document_limit && stats?.total_documents !== undefined && (
              <div className="usage-bar-wrap">
                <div
                  className="usage-bar"
                  style={{
                    width: `${Math.min(100, (stats.total_documents / user.plan.document_limit) * 100)}%`,
                    background: (stats.total_documents / user.plan.document_limit) > 0.85
                      ? "var(--c-danger)"
                      : (stats.total_documents / user.plan.document_limit) > 0.6
                      ? "var(--c-warning)"
                      : "var(--c-primary)",
                  }}
                />
              </div>
            )}
            <div style={{ marginTop: "0.65rem", fontSize: "0.76rem", color: "var(--c-text-3)" }}>
              Current plan: <strong style={{ color: "var(--c-text-2)" }}>{user?.plan?.name || planName}</strong>
              {user?.business_id && <span style={{ marginLeft: 8 }}>· Business workspace</span>}
            </div>
          </div>
        </div>
      )}

      {renewDoc && (
        <RenewModal
          doc={renewDoc}
          onClose={() => setRenewDoc(null)}
          onRenewed={fetchDashboard}
        />
      )}

    </div>
  );
}
