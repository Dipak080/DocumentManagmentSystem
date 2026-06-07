import { useEffect, useRef, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../api/api";
import {
  FaBell, FaTimesCircle, FaExclamationCircle,
  FaClock, FaCalendarCheck, FaCheckCircle, FaInbox, FaTimes,
} from "react-icons/fa";

/* ─── helpers ───────────────────────────────────────────────── */
function daysUntil(dateStr) {
  if (!dateStr) return null;
  return Math.ceil((new Date(dateStr) - new Date()) / 86400000);
}

function buildNotifications(docs) {
  const notes = [];
  docs.forEach((doc) => {
    if (doc.status === "renewed") return;
    const d = daysUntil(doc.expiry_date);
    if (d === null) return;

    if (d < 0) {
      notes.push({ id: `${doc.id}-expired`, docId: doc.id, title: doc.title,
        type: "expired", label: `Expired ${Math.abs(d)} day${Math.abs(d) !== 1 ? "s" : ""} ago`,
        color: "#ef4444", bg: "rgba(239,68,68,0.08)", icon: <FaTimesCircle />, priority: 0 });
    } else if (d === 0) {
      notes.push({ id: `${doc.id}-today`, docId: doc.id, title: doc.title,
        type: "today", label: "Expires today!",
        color: "#ef4444", bg: "rgba(239,68,68,0.08)", icon: <FaExclamationCircle />, priority: 1 });
    } else if (d === 1) {
      notes.push({ id: `${doc.id}-1d`, docId: doc.id, title: doc.title,
        type: "1day", label: "Expires tomorrow",
        color: "#f97316", bg: "rgba(249,115,22,0.08)", icon: <FaClock />, priority: 2 });
    } else if (d <= 3) {
      notes.push({ id: `${doc.id}-3d`, docId: doc.id, title: doc.title,
        type: "3day", label: `Expires in ${d} days`,
        color: "#eab308", bg: "rgba(234,179,8,0.08)", icon: <FaClock />, priority: 3 });
    } else if (d <= 7) {
      notes.push({ id: `${doc.id}-7d`, docId: doc.id, title: doc.title,
        type: "7day", label: `Expires in ${d} days`,
        color: "#3b82f6", bg: "rgba(59,130,246,0.08)", icon: <FaCalendarCheck />, priority: 4 });
    }
  });
  return notes.sort((a, b) => a.priority - b.priority);
}

const STORAGE_KEY  = "dms_notif_read";
const POPUP_KEY    = "dms_popup_shown";
const POPUP_TTL_MS = 60 * 60 * 1000; // re-show popup after 1 hour

function getRead() {
  try { return new Set(JSON.parse(localStorage.getItem(STORAGE_KEY) || "[]")); }
  catch { return new Set(); }
}
function saveRead(set) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify([...set]));
}
function shouldShowPopup() {
  const ts = sessionStorage.getItem(POPUP_KEY);
  if (!ts) return true;
  return Date.now() - Number(ts) > POPUP_TTL_MS;
}
function markPopupShown() {
  sessionStorage.setItem(POPUP_KEY, String(Date.now()));
}

const TYPE_HEADER = {
  expired: "Already Expired",
  today:   "Expiring Today",
  "1day":  "Expiring Tomorrow",
  "3day":  "Expiring in 3 Days",
  "7day":  "Expiring in 7 Days",
};

/* ─── popup component ───────────────────────────────────────── */
function NotificationPopup({ notifications, onClose, onView }) {
  const [progress, setProgress] = useState(100);
  const DURATION = 10000;

  useEffect(() => {
    const start = Date.now();
    const interval = setInterval(() => {
      const elapsed = Date.now() - start;
      const remaining = Math.max(0, 100 - (elapsed / DURATION) * 100);
      setProgress(remaining);
      if (remaining === 0) { clearInterval(interval); onClose(); }
    }, 50);
    return () => clearInterval(interval);
  }, [onClose]);

  /* highest priority color for the top strip */
  const topColor = notifications[0]?.color || "#6366f1";

  /* count summary */
  const expired  = notifications.filter((n) => n.type === "expired" || n.type === "today").length;
  const expiring = notifications.filter((n) => ["1day","3day","7day"].includes(n.type)).length;

  return (
    <div style={{
      position: "fixed",
      bottom: "5.5rem",
      right: "1.75rem",
      width: 340,
      background: "var(--c-surface)",
      border: "1.5px solid var(--c-border-hover)",
      borderRadius: "var(--r-xl)",
      boxShadow: "0 24px 64px rgba(0,0,0,0.22), 0 0 0 1px rgba(0,0,0,0.04)",
      zIndex: 8000,
      overflow: "hidden",
      animation: "popupSlideIn 0.35s cubic-bezier(0.34,1.56,0.64,1)",
    }}>
      {/* TOP COLOUR STRIP */}
      <div style={{
        height: 4,
        background: `linear-gradient(90deg, ${topColor}, ${topColor}88)`,
      }} />

      {/* PROGRESS BAR */}
      <div style={{
        position: "absolute", top: 4, left: 0,
        height: 3, background: `${topColor}44`,
        width: `${progress}%`,
        transition: "width 0.05s linear",
        borderRadius: "0 2px 2px 0",
      }} />

      {/* HEADER */}
      <div style={{
        padding: "0.85rem 1rem 0.65rem",
        display: "flex", alignItems: "flex-start", gap: "0.75rem",
        borderBottom: "1px solid var(--c-border)",
      }}>
        {/* BELL ICON */}
        <div style={{
          width: 40, height: 40, borderRadius: 12, flexShrink: 0,
          background: `${topColor}15`,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.1rem", color: topColor,
        }}>
          <FaBell style={{ animation: "bellRing 1.5s ease 0.3s 2" }} />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 800, fontSize: "0.88rem", color: "var(--c-text)", marginBottom: 2 }}>
            Document Expiry Alert
          </div>
          <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)", lineHeight: 1.4 }}>
            {expired > 0 && (
              <span style={{ color: "#ef4444", fontWeight: 600 }}>
                {expired} expired/expiring today
              </span>
            )}
            {expired > 0 && expiring > 0 && " · "}
            {expiring > 0 && (
              <span style={{ color: "#f97316", fontWeight: 600 }}>
                {expiring} expiring soon
              </span>
            )}
          </div>
        </div>

        <button onClick={onClose} style={{
          background: "none", border: "none", cursor: "pointer",
          color: "var(--c-text-3)", padding: 4, borderRadius: 6,
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "0.85rem", flexShrink: 0,
          transition: "color 0.15s",
        }}
          onMouseEnter={(e) => { e.currentTarget.style.color = "var(--c-text)"; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = "var(--c-text-3)"; }}
        >
          <FaTimes />
        </button>
      </div>

      {/* NOTIFICATION LIST (max 5) */}
      <div style={{ maxHeight: 220, overflowY: "auto" }}>
        {notifications.slice(0, 5).map((n) => (
          <div key={n.id} style={{
            display: "flex", alignItems: "center", gap: "0.65rem",
            padding: "0.6rem 1rem",
            borderBottom: "1px solid var(--c-border)",
            background: n.bg,
          }}>
            <div style={{
              width: 28, height: 28, borderRadius: "50%", flexShrink: 0,
              background: `${n.color}18`, color: n.color,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "0.78rem",
            }}>
              {n.icon}
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: "0.79rem", fontWeight: 700, color: "var(--c-text)",
                whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
              }}>
                {n.title}
              </div>
              <div style={{ fontSize: "0.7rem", color: n.color, fontWeight: 600, marginTop: 1 }}>
                {n.label}
              </div>
            </div>
          </div>
        ))}
        {notifications.length > 5 && (
          <div style={{
            padding: "0.45rem 1rem",
            fontSize: "0.72rem", color: "var(--c-text-3)",
            textAlign: "center", fontWeight: 600,
            background: "var(--c-surface-2)",
          }}>
            +{notifications.length - 5} more notifications
          </div>
        )}
      </div>

      {/* FOOTER BUTTONS */}
      <div style={{
        padding: "0.65rem 1rem",
        display: "flex", gap: "0.5rem",
        borderTop: "1px solid var(--c-border)",
        background: "var(--c-surface-2)",
      }}>
        <button onClick={onClose} style={{
          flex: 1, padding: "0.45rem",
          background: "transparent",
          border: "1.5px solid var(--c-border-hover)",
          borderRadius: "var(--r-sm)",
          color: "var(--c-text-3)", fontSize: "0.76rem", fontWeight: 600,
          cursor: "pointer",
        }}>
          Dismiss
        </button>
        <button onClick={onView} style={{
          flex: 2, padding: "0.45rem",
          background: `linear-gradient(135deg, ${topColor}, ${topColor}cc)`,
          border: "none",
          borderRadius: "var(--r-sm)",
          color: "#fff", fontSize: "0.76rem", fontWeight: 700,
          cursor: "pointer",
          display: "flex", alignItems: "center", justifyContent: "center", gap: "0.35rem",
          boxShadow: `0 4px 12px ${topColor}44`,
        }}>
          <FaCheckCircle style={{ fontSize: "0.7rem" }} />
          View Documents
        </button>
      </div>
    </div>
  );
}

/* ─── main component ────────────────────────────────────────── */
export default function NotificationBell() {
  const [notifications, setNotifications] = useState([]);
  const [read,          setRead]          = useState(getRead);
  const [open,          setOpen]          = useState(false);
  const [showPopup,     setShowPopup]     = useState(false);
  const navigate  = useNavigate();
  const panelRef  = useRef();

  const load = useCallback(async () => {
    try {
      const res  = await API.get("/documents");
      const docs = Array.isArray(res.data) ? res.data : (res.data?.data || []);
      const notes = buildNotifications(docs);
      setNotifications(notes);
      /* show popup once per hour if there are unread alerts */
      if (notes.length > 0 && shouldShowPopup()) {
        setTimeout(() => { setShowPopup(true); markPopupShown(); }, 1500);
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => { load(); }, [load]);

  /* close dropdown on outside click */
  useEffect(() => {
    if (!open) return;
    const handler = (e) => {
      if (panelRef.current && !panelRef.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  const unread = notifications.filter((n) => !read.has(n.id)).length;

  const markAllRead = () => {
    const next = new Set([...read, ...notifications.map((n) => n.id)]);
    setRead(next); saveRead(next);
  };

  const markOne = (id) => {
    const next = new Set([...read, id]);
    setRead(next); saveRead(next);
  };

  const handleItemClick = (n) => {
    markOne(n.id); setOpen(false); navigate("/documents");
  };

  const handleOpen = () => {
    setOpen((v) => !v);
    if (!open) load();
  };

  const handlePopupView = () => {
    markAllRead(); setShowPopup(false); navigate("/documents");
  };

  const grouped = notifications.reduce((acc, n) => {
    if (!acc[n.type]) acc[n.type] = [];
    acc[n.type].push(n);
    return acc;
  }, {});

  return (
    <>
      {/* ── AUTO POPUP ── */}
      {showPopup && notifications.length > 0 && (
        <NotificationPopup
          notifications={notifications}
          onClose={() => setShowPopup(false)}
          onView={handlePopupView}
        />
      )}

      {/* ── BELL BUTTON ── */}
      <div style={{ position: "relative" }} ref={panelRef}>
        <button
          onClick={handleOpen}
          title="Notifications"
          style={{
            position: "relative",
            width: 38, height: 38, borderRadius: "50%",
            background: open ? "var(--c-primary-alpha)" : "var(--c-surface-2)",
            border: `1.5px solid ${open ? "var(--c-primary)" : "var(--c-border)"}`,
            color: open ? "var(--c-primary)" : "var(--c-text-2)",
            display: "flex", alignItems: "center", justifyContent: "center",
            cursor: "pointer", transition: "all 0.15s ease", fontSize: "0.95rem",
          }}
        >
          <FaBell style={{ animation: unread > 0 ? "bellRing 2s ease infinite" : "none" }} />
          {unread > 0 && (
            <span style={{
              position: "absolute", top: -4, right: -4,
              minWidth: 18, height: 18, borderRadius: 9,
              background: "#ef4444", color: "#fff",
              fontSize: "0.62rem", fontWeight: 800,
              display: "flex", alignItems: "center", justifyContent: "center",
              padding: "0 4px",
              border: "2px solid var(--c-surface)",
              boxShadow: "0 2px 6px rgba(239,68,68,0.5)",
            }}>
              {unread > 99 ? "99+" : unread}
            </span>
          )}
        </button>

        {/* ── DROPDOWN PANEL ── */}
        {open && (
          <div style={{
            position: "absolute", top: "calc(100% + 10px)", right: 0,
            width: 360, maxHeight: 480,
            background: "var(--c-surface)",
            border: "1.5px solid var(--c-border-hover)",
            borderRadius: "var(--r-xl)",
            boxShadow: "0 20px 60px rgba(0,0,0,0.18)",
            zIndex: 9000, overflow: "hidden",
            animation: "slideDown 0.18s ease",
            display: "flex", flexDirection: "column",
          }}>

            {/* DROPDOWN HEADER */}
            <div style={{
              padding: "0.9rem 1.1rem 0.7rem",
              borderBottom: "1px solid var(--c-border)",
              display: "flex", alignItems: "center", justifyContent: "space-between",
              flexShrink: 0,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <FaBell style={{ color: "var(--c-primary)", fontSize: "0.9rem" }} />
                <span style={{ fontWeight: 700, fontSize: "0.88rem", color: "var(--c-text)" }}>
                  Notifications
                </span>
                {unread > 0 && (
                  <span style={{
                    padding: "1px 8px", borderRadius: 12,
                    background: "rgba(239,68,68,0.1)",
                    border: "1px solid rgba(239,68,68,0.2)",
                    color: "#ef4444", fontSize: "0.7rem", fontWeight: 700,
                  }}>
                    {unread} new
                  </span>
                )}
              </div>
              {unread > 0 && (
                <button onClick={markAllRead} style={{
                  background: "none", border: "none", cursor: "pointer",
                  fontSize: "0.72rem", color: "var(--c-primary)", fontWeight: 600,
                  padding: "2px 6px", borderRadius: 4,
                }}>
                  Mark all read
                </button>
              )}
            </div>

            {/* DROPDOWN BODY */}
            <div style={{ overflowY: "auto", flex: 1 }}>
              {notifications.length === 0 ? (
                <div style={{
                  padding: "2.5rem 1rem",
                  display: "flex", flexDirection: "column", alignItems: "center", gap: "0.6rem",
                }}>
                  <FaInbox style={{ fontSize: "2rem", color: "var(--c-text-3)" }} />
                  <div style={{ fontSize: "0.82rem", color: "var(--c-text-3)", fontWeight: 600 }}>All caught up!</div>
                  <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)", textAlign: "center" }}>
                    No expiry alerts at the moment
                  </div>
                </div>
              ) : (
                Object.entries(grouped).map(([type, items]) => (
                  <div key={type}>
                    <div style={{
                      padding: "0.45rem 1.1rem 0.25rem",
                      fontSize: "0.67rem", fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.08em",
                      color: "var(--c-text-3)",
                      background: "var(--c-surface-2)",
                      borderBottom: "1px solid var(--c-border)",
                    }}>
                      {TYPE_HEADER[type]}
                    </div>
                    {items.map((n) => {
                      const isRead = read.has(n.id);
                      return (
                        <div key={n.id} onClick={() => handleItemClick(n)} style={{
                          display: "flex", alignItems: "flex-start", gap: "0.75rem",
                          padding: "0.75rem 1.1rem",
                          borderBottom: "1px solid var(--c-border)",
                          background: isRead ? "transparent" : n.bg,
                          cursor: "pointer", transition: "background 0.15s ease",
                        }}
                          onMouseEnter={(e) => { e.currentTarget.style.background = "var(--c-hover)"; }}
                          onMouseLeave={(e) => { e.currentTarget.style.background = isRead ? "transparent" : n.bg; }}
                        >
                          <div style={{
                            width: 32, height: 32, borderRadius: "50%", flexShrink: 0,
                            background: `${n.color}18`, color: n.color,
                            display: "flex", alignItems: "center", justifyContent: "center", fontSize: "0.85rem",
                          }}>
                            {n.icon}
                          </div>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <div style={{
                              fontSize: "0.81rem", fontWeight: isRead ? 500 : 700,
                              color: "var(--c-text)",
                              whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                            }}>
                              {n.title}
                            </div>
                            <div style={{ fontSize: "0.72rem", color: n.color, marginTop: 2, fontWeight: 600 }}>
                              {n.label}
                            </div>
                          </div>
                          {!isRead && (
                            <div style={{
                              width: 8, height: 8, borderRadius: "50%",
                              background: n.color, flexShrink: 0, marginTop: 6,
                            }} />
                          )}
                        </div>
                      );
                    })}
                  </div>
                ))
              )}
            </div>

            {/* DROPDOWN FOOTER */}
            {notifications.length > 0 && (
              <div style={{ padding: "0.65rem 1.1rem", borderTop: "1px solid var(--c-border)", flexShrink: 0 }}>
                <button
                  onClick={() => { setOpen(false); navigate("/documents"); }}
                  style={{
                    width: "100%", padding: "0.45rem",
                    background: "var(--c-primary-alpha)",
                    border: "1.5px solid rgba(99,102,241,0.2)",
                    borderRadius: "var(--r-sm)",
                    color: "var(--c-primary)", fontSize: "0.78rem", fontWeight: 600,
                    cursor: "pointer", display: "flex", alignItems: "center",
                    justifyContent: "center", gap: "0.4rem",
                  }}
                >
                  <FaCheckCircle style={{ fontSize: "0.75rem" }} /> View all documents
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes bellRing {
          0%,100% { transform: rotate(0); }
          10%      { transform: rotate(14deg); }
          20%      { transform: rotate(-12deg); }
          30%      { transform: rotate(10deg); }
          40%      { transform: rotate(-8deg); }
          50%      { transform: rotate(0); }
        }
        @keyframes slideDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        @keyframes popupSlideIn {
          from { opacity: 0; transform: translateY(24px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0)   scale(1); }
        }
      `}</style>
    </>
  );
}
