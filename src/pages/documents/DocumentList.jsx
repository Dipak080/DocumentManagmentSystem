import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/api";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import { useAuth } from "../../context/AuthContext";
import ConfirmModal from "../../components/ui/ConfirmModal";
import {
  FaFileAlt, FaFilePdf, FaFileWord, FaFileImage, FaFileExcel,
  FaCalendarAlt, FaEye, FaTrashAlt, FaUpload, FaRedo,
  FaTimes, FaCloudUploadAlt, FaSpinner, FaCheckCircle, FaSearch,
  FaFolder, FaBuilding, FaTrash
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

function getDocStatus(doc) {
  if (doc.status === "renewed") return "renewed";
  const days = daysUntil(doc.expiry_date);
  if (days === null) return "active";
  if (days < 0)  return "expired";
  if (days <= 7) return "expiring";
  return "active";
}

const STATUS_LABEL = {
  active:   "Active",
  expiring: "Expiring",
  expired:  "Expired",
  renewed:  "Renewed",
};

function RenewModal({ doc, onClose, onRenewed }) {
  const fileRef = useRef();
  const [newDate, setNewDate] = useState("");
  const [file,    setFile]    = useState(null);
  const [loading, setLoading] = useState(false);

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
              type="date" className="form-control"
              min={today} value={newDate}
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
              Replace File <span style={{ color: "var(--c-text-3)", fontWeight: 400, textTransform: "none", letterSpacing: 0 }}>(optional)</span>
            </label>
            <div className="upload-zone" style={{ padding: "1.3rem 1rem" }} onClick={() => fileRef.current.click()}>
              <input ref={fileRef} type="file" style={{ display: "none" }} onChange={(e) => setFile(e.target.files[0])} />
              {file ? (
                <div>
                  <FaCheckCircle style={{ fontSize: "1.3rem", color: "var(--c-success)", marginBottom: 6 }} />
                  <p className="upload-zone-label" style={{ color: "var(--c-success)", fontWeight: 600, fontSize: "0.82rem" }}>{file.name}</p>
                  <p className="upload-zone-hint">{(file.size / 1024).toFixed(1)} KB — click to change</p>
                </div>
              ) : (
                <div>
                  <FaCloudUploadAlt style={{ fontSize: "1.4rem", color: "var(--c-text-3)", marginBottom: 6 }} />
                  <p className="upload-zone-label" style={{ fontSize: "0.82rem" }}>Click to upload replacement file</p>
                  <p className="upload-zone-hint">Images (JPG, PNG, GIF, WebP) or PDF — max 50 MB</p>
                </div>
              )}
            </div>
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-outline-light btn-sm" onClick={onClose}>Cancel</button>
          <button
            className="btn btn-success btn-sm d-flex align-items-center gap-2"
            onClick={handleRenew} disabled={loading}
          >
            {loading ? <><FaSpinner className="spin" /> Processing…</> : <><FaRedo style={{ fontSize: "0.75rem" }} /> Mark as Renewed</>}
          </button>
        </div>
      </div>
    </div>
  );
}

const FILTERS = ["all", "active", "expiring", "expired", "renewed"];

export default function DocumentList() {
  const { user } = useAuth();
  const [docs,       setDocs]       = useState([]);
  const [loading,    setLoading]    = useState(true);
  const [filter,     setFilter]     = useState("all");
  const [search,     setSearch]     = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [deptId,     setDeptId]     = useState("");
  const [categories, setCategories] = useState([]);
  const [departments,setDepartments]= useState([]);
  const [renewDoc,   setRenewDoc]   = useState(null);
  const [confirm,    setConfirm]    = useState(null);

  const isBusinessUser = !!user?.business_id;
  const isAdmin  = user?.role === "admin" && !!user?.business_id;
  const isStaff  = user?.role === "staff";
  const perm     = user?.permission || {};
  const canCreate = !isStaff || !!perm.document_create;
  const canEdit   = !isStaff || !!perm.document_edit;
  const canDelete = !isStaff || !!perm.document_delete;

  const fetchDocs = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search)     params.search      = search;
      if (categoryId) params.category_id  = categoryId;
      if (deptId)     params.department_id = deptId;
      const res = await API.get("/documents", { params });
      setDocs(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch {
      toast.error("Failed to load documents");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    API.get("/categories").then((r) => setCategories(r.data?.data || r.data || [])).catch(() => {});
    if (isBusinessUser) {
      API.get("/departments").then((r) => setDepartments(r.data?.data || r.data || [])).catch(() => {});
    }
  }, [isBusinessUser]);

  useEffect(() => { fetchDocs(); }, [search, categoryId, deptId]);

  const handleDelete = (id) => {
    setConfirm({
      title: "Move to Trash?",
      message: "This document will be moved to trash. You can restore it later.",
      confirmLabel: "Move to Trash",
      confirmColor: "#ef4444",
      onConfirm: async () => {
        try {
          await API.delete(`/documents/${id}`);
          toast.success("Document moved to trash");
          fetchDocs();
        } catch {
          toast.error("Could not delete document");
        }
      },
    });
  };

  const handleView = async (doc) => {
    try {
      const res = await API.get(`/documents/${doc.id}/download`, { responseType: "blob" });
      const url = URL.createObjectURL(res.data);
      window.open(url, "_blank");
    } catch {
      toast.error("Could not open file");
    }
  };

  const filtered = docs.filter((doc) => {
    const status = getDocStatus(doc);
    return filter === "all" || status === filter;
  });

  const countByStatus = (s) => docs.filter((d) => getDocStatus(d) === s).length;

  return (
    <div>

      {/* PAGE HEADER */}
      <div className="page-header-row">
        <div className="page-title-block">
          <h2>{isAdmin ? "All Documents" : "My Documents"}</h2>
          <p>{loading ? "Loading…" : `${filtered.length} of ${docs.length} document${docs.length !== 1 ? "s" : ""}`}</p>
        </div>
        <div style={{ display: "flex", gap: "0.5rem", flexShrink: 0 }}>
          <Link to="/documents/trash" className="btn btn-outline-light d-flex align-items-center gap-2"
            style={{ height: 42, fontSize: "0.82rem", whiteSpace: "nowrap" }}>
            <FaTrash style={{ fontSize: "0.75rem" }} /> Trash
          </Link>
          {canCreate && (
            <Link to="/documents/upload" className="btn btn-primary d-flex align-items-center gap-2"
              style={{ height: 42, whiteSpace: "nowrap" }}>
              <FaUpload style={{ fontSize: "0.8rem" }} /> New Document
            </Link>
          )}
        </div>
      </div>

      {/* SEARCH + FILTERS ROW */}
      <div style={{ display: "flex", gap: "0.6rem", marginBottom: "0.75rem", flexWrap: "wrap", alignItems: "center" }}>
        {/* SEARCH */}
        <div style={{
          display: "flex", alignItems: "center",
          flex: "1 1 220px", minWidth: 180, height: 42,
          border: "1px solid var(--c-border)",
          borderRadius: "var(--r-sm)",
          background: "var(--c-surface)",
          transition: "border-color 0.15s ease",
        }}
          onFocusCapture={(e) => { e.currentTarget.style.borderColor = "var(--c-primary)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--c-primary-alpha)"; }}
          onBlurCapture={(e)  => { e.currentTarget.style.borderColor = "var(--c-border)";  e.currentTarget.style.boxShadow = "none"; }}
        >
          <FaSearch style={{
            flexShrink: 0, marginLeft: 12,
            color: "var(--c-text-3)", fontSize: "0.78rem", pointerEvents: "none",
          }} />
          <input
            placeholder="Search by title…"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{
              flex: 1, border: "none", outline: "none", boxShadow: "none",
              background: "transparent", height: "100%",
              paddingLeft: "0.5rem", paddingRight: "0.4rem",
              fontSize: "0.875rem", color: "var(--c-text)",
            }}
          />
          {search && (
            <button onClick={() => setSearch("")} style={{
              flexShrink: 0, marginRight: 8,
              background: "none", border: "none", color: "var(--c-text-3)",
              cursor: "pointer", padding: "2px",
              display: "flex", alignItems: "center",
            }}>
              <FaTimes style={{ fontSize: "0.75rem" }} />
            </button>
          )}
        </div>

        {/* CATEGORY */}
        {categories.length > 0 && (
          <select
            className="form-select"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            style={{ flex: "0 1 170px", minWidth: 130, height: 42, fontSize: "0.82rem" }}
          >
            <option value="">All Categories</option>
            {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        )}

        {/* DEPARTMENT */}
        {isBusinessUser && departments.length > 0 && (
          <select
            className="form-select"
            value={deptId}
            onChange={(e) => setDeptId(e.target.value)}
            style={{ flex: "0 1 170px", minWidth: 130, height: 42, fontSize: "0.82rem" }}
          >
            <option value="">All Departments</option>
            {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
          </select>
        )}
      </div>

      {/* FILTER TABS */}
      <div className="filter-tabs" style={{ marginBottom: "1.25rem" }}>
        {FILTERS.map((f) => {
          const count = f === "all" ? docs.length : countByStatus(f);
          const activeClass = filter === f
            ? f === "expired" ? "active-danger" : f === "expiring" ? "active-warning" : "active"
            : "";
          return (
            <button
              key={f}
              className={`filter-tab ${filter === f ? activeClass : ""}`}
              onClick={() => setFilter(f)}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
              {count > 0 && <span style={{ marginLeft: 5, opacity: 0.75 }}>({count})</span>}
            </button>
          );
        })}
      </div>

      {/* GRID */}
      <div className="row g-3">

        {loading && Array(6).fill(0).map((_, i) => (
          <div className="col-12 col-sm-6 col-lg-4" key={i}>
            <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-lg)", padding: "1.1rem" }}>
              <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.85rem" }}>
                <Skeleton width={40} height={40} borderRadius={10} />
                <div style={{ flex: 1 }}>
                  <Skeleton width="70%" height={14} />
                  <Skeleton width="45%" height={12} style={{ marginTop: 6 }} />
                </div>
              </div>
              <Skeleton height={12} width="55%" />
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <Skeleton height={32} borderRadius={8} style={{ flex: 1 }} />
                <Skeleton height={32} borderRadius={8} style={{ flex: 1 }} />
              </div>
            </div>
          </div>
        ))}

        {!loading && filtered.length === 0 && (
          <div className="col-12">
            <div className="empty-state">
              <div className="empty-state-icon"><FaFileAlt /></div>
              <h6>{docs.length === 0 ? "No documents yet" : "No documents match this filter"}</h6>
              <p>{docs.length === 0 ? "Upload your first document to get started." : "Try changing the filter or search term."}</p>
              {docs.length === 0 && canCreate && (
                <Link to="/documents/upload" className="btn btn-primary mt-3 d-inline-flex align-items-center gap-2">
                  <FaUpload style={{ fontSize: "0.8rem" }} /> Upload Document
                </Link>
              )}
            </div>
          </div>
        )}

        {!loading && filtered.map((doc) => {
          const { icon, color } = getFileIcon(doc.file_name);
          const status = getDocStatus(doc);
          const days   = daysUntil(doc.expiry_date);

          return (
            <div className="col-12 col-sm-6 col-lg-4" key={doc.id}>
              <div className="doc-card" style={{
                borderColor: status === "expired"  ? "rgba(239,68,68,0.2)"
                  : status === "expiring" ? "rgba(245,158,11,0.2)"
                  : undefined,
              }}>

                {/* HEADER ROW */}
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.75rem" }}>
                  <div className="doc-type-icon" style={{ background: `${color}18`, color }}>
                    {icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="doc-title">{doc.title}</div>
                    {doc.category?.name && (
                      <div style={{ fontSize: "0.7rem", color: "var(--c-text-3)", marginTop: 2 }}>
                        {doc.category.name}
                      </div>
                    )}
                  </div>
                  <span className={`doc-status doc-status-${status}`}>
                    {STATUS_LABEL[status]}
                  </span>
                </div>

                {/* EXPIRY */}
                <div className="doc-meta" style={{ marginBottom: "0.75rem" }}>
                  <FaCalendarAlt style={{ fontSize: "0.65rem" }} />
                  <span style={{
                    color: status === "expired"  ? "var(--c-danger)"
                      : status === "expiring" ? "var(--c-warning)"
                      : "var(--c-text-3)",
                  }}>
                    {doc.expiry_date
                      ? new Date(doc.expiry_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                      : "No expiry"}
                  </span>
                  {days !== null && days >= 0 && days <= 7 && (
                    <span style={{ marginLeft: 4, fontSize: "0.68rem", color: "var(--c-warning)", background: "var(--c-warning-alpha)", padding: "1px 6px", borderRadius: 4 }}>
                      {days === 0 ? "Today" : `${days}d`}
                    </span>
                  )}
                </div>

                {/* NOTE */}
                {doc.note && (
                  <div style={{
                    fontSize: "0.78rem", color: "var(--c-text-2)",
                    background: "var(--c-surface-2)", borderRadius: "var(--r-sm)",
                    padding: "0.4rem 0.6rem", marginBottom: "0.65rem",
                    overflow: "hidden", display: "-webkit-box",
                    WebkitLineClamp: 2, WebkitBoxOrient: "vertical",
                  }}>
                    {doc.note}
                  </div>
                )}

                {/* FILE NAME */}
                {doc.file_name && (
                  <div className="doc-filename" style={{ marginBottom: "0.75rem", paddingBottom: "0.65rem", borderBottom: "1px solid var(--c-border)" }}>
                    {doc.file_name}
                  </div>
                )}

                {/* UPLOADER BADGE (admin only) */}
                {isAdmin && doc.uploaded_by && (
                  <div style={{
                    display: "inline-flex", alignItems: "center", gap: 5,
                    fontSize: "0.72rem", color: "var(--c-primary)",
                    background: "var(--c-primary-alpha)", borderRadius: 5,
                    padding: "2px 8px", marginBottom: "0.6rem",
                  }}>
                    <FaUpload style={{ fontSize: "0.6rem" }} />
                    {doc.uploaded_by.name}
                  </div>
                )}

                {/* ACTIONS */}
                <div style={{ display: "flex", gap: "0.4rem", marginTop: "auto", flexWrap: "wrap" }}>
                  <button
                    onClick={() => handleView(doc)}
                    className="btn btn-primary btn-sm d-flex align-items-center justify-content-center gap-1"
                    style={{ flex: 1, minWidth: 70 }}
                  >
                    <FaEye style={{ fontSize: "0.75rem" }} /> View
                  </button>

                  {canEdit && (status === "expired" || status === "expiring") && (
                    <button
                      className="btn btn-sm d-flex align-items-center justify-content-center gap-1"
                      onClick={() => setRenewDoc(doc)}
                      style={{
                        flex: 1, minWidth: 70,
                        background: "var(--c-success-alpha)",
                        border: "1px solid rgba(34,197,94,0.25)",
                        color: "var(--c-success)",
                      }}
                    >
                      <FaRedo style={{ fontSize: "0.65rem" }} /> Renew
                    </button>
                  )}

                  {canDelete && (
                    <button
                      className="btn btn-sm d-flex align-items-center justify-content-center gap-1"
                      onClick={() => handleDelete(doc.id)}
                      style={{
                        flex: 1, minWidth: 70,
                        background: "var(--c-danger-alpha)",
                        border: "1px solid rgba(239,68,68,0.2)",
                        color: "var(--c-danger)",
                      }}
                    >
                      <FaTrashAlt style={{ fontSize: "0.7rem" }} /> Delete
                    </button>
                  )}
                </div>

              </div>
            </div>
          );
        })}

      </div>

      {renewDoc && (
        <RenewModal
          doc={renewDoc}
          onClose={() => setRenewDoc(null)}
          onRenewed={fetchDocs}
        />
      )}

      {confirm && (
        <ConfirmModal
          {...confirm}
          onClose={() => setConfirm(null)}
        />
      )}

    </div>
  );
}
