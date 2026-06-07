import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import API from "../../api/api";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import {
  FaTrashAlt, FaUndo, FaTimesCircle, FaFileAlt,
  FaFilePdf, FaFileWord, FaFileImage, FaFileExcel,
  FaCalendarAlt, FaSpinner, FaArrowLeft
} from "react-icons/fa";

function getFileIcon(fileName) {
  const ext = (fileName || "").split(".").pop().toLowerCase();
  if (ext === "pdf")                         return { icon: <FaFilePdf />,   color: "#ef4444" };
  if (["doc","docx"].includes(ext))          return { icon: <FaFileWord />,  color: "#3b82f6" };
  if (["xls","xlsx","csv"].includes(ext))    return { icon: <FaFileExcel />, color: "#22c55e" };
  if (["png","jpg","jpeg","gif","webp"].includes(ext)) return { icon: <FaFileImage />, color: "#f59e0b" };
  return { icon: <FaFileAlt />, color: "#94a3b8" };
}

export default function DocumentTrash() {
  const { user } = useAuth();
  const isStaff   = user?.role === "staff";
  const perm      = user?.permission || {};
  const canEdit   = !isStaff || !!perm.document_edit;
  const canDelete = !isStaff || !!perm.document_delete;

  const [docs,    setDocs]    = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy,    setBusy]    = useState(null);
  const [confirm, setConfirm] = useState(null);

  const fetchTrash = async () => {
    try {
      setLoading(true);
      const res = await API.get("/documents/trash");
      setDocs(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch {
      toast.error("Failed to load trash");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchTrash(); }, []);

  const handleRestore = async (id) => {
    setBusy(`restore-${id}`);
    try {
      await API.post(`/documents/restore/${id}`);
      toast.success("Document restored");
      fetchTrash();
    } catch {
      toast.error("Could not restore document");
    } finally {
      setBusy(null);
    }
  };

  const handleForceDelete = (id) => {
    setConfirm({
      title: "Delete Forever?",
      message: "This document will be permanently deleted and cannot be recovered.",
      confirmLabel: "Delete Forever",
      confirmColor: "#ef4444",
      onConfirm: async () => {
        setBusy(`delete-${id}`);
        try {
          await API.delete(`/documents/force/${id}`);
          toast.success("Document permanently deleted");
          fetchTrash();
        } catch {
          toast.error("Could not delete document");
        } finally {
          setBusy(null);
        }
      },
    });
  };

  return (
    <div>
      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Trash</h2>
          <p>{loading ? "Loading…" : `${docs.length} deleted document${docs.length !== 1 ? "s" : ""}`}</p>
        </div>
        <Link to="/documents" className="btn btn-outline-light d-flex align-items-center gap-2">
          <FaArrowLeft style={{ fontSize: "0.8rem" }} /> Back to Documents
        </Link>
      </div>

      {docs.length > 0 && (
        <div style={{
          background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)",
          borderRadius: "var(--r-md)", padding: "0.75rem 1rem",
          fontSize: "0.8rem", color: "var(--c-danger)", marginBottom: "1.25rem",
        }}>
          Documents in trash can be restored or permanently deleted. Permanently deleted files cannot be recovered.
        </div>
      )}

      <div className="row g-3">
        {loading && Array(4).fill(0).map((_, i) => (
          <div className="col-12 col-sm-6 col-lg-4" key={i}>
            <div style={{ background: "var(--c-surface)", border: "1px solid var(--c-border)", borderRadius: "var(--r-lg)", padding: "1.1rem" }}>
              <div style={{ display: "flex", gap: "0.75rem", marginBottom: "0.85rem" }}>
                <Skeleton width={40} height={40} borderRadius={10} />
                <div style={{ flex: 1 }}>
                  <Skeleton width="70%" height={14} />
                  <Skeleton width="45%" height={12} style={{ marginTop: 6 }} />
                </div>
              </div>
              <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
                <Skeleton height={32} borderRadius={8} style={{ flex: 1 }} />
                <Skeleton height={32} borderRadius={8} style={{ flex: 1 }} />
              </div>
            </div>
          </div>
        ))}

        {!loading && docs.length === 0 && (
          <div className="col-12">
            <div className="empty-state">
              <div className="empty-state-icon"><FaTrashAlt /></div>
              <h6>Trash is empty</h6>
              <p>Deleted documents will appear here.</p>
            </div>
          </div>
        )}

        {!loading && docs.map((doc) => {
          const { icon, color } = getFileIcon(doc.file_name);
          return (
            <div className="col-12 col-sm-6 col-lg-4" key={doc.id}>
              <div className="doc-card" style={{ opacity: 0.85 }}>
                <div style={{ display: "flex", alignItems: "flex-start", gap: "0.75rem", marginBottom: "0.75rem" }}>
                  <div className="doc-type-icon" style={{ background: `${color}18`, color }}>
                    {icon}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="doc-title">{doc.title}</div>
                    {doc.category?.name && (
                      <div style={{ fontSize: "0.7rem", color: "var(--c-text-3)", marginTop: 2 }}>{doc.category.name}</div>
                    )}
                  </div>
                  <span style={{
                    fontSize: "0.68rem", fontWeight: 600, padding: "2px 8px", borderRadius: 4,
                    background: "var(--c-danger-alpha)", color: "var(--c-danger)",
                    border: "1px solid rgba(239,68,68,0.2)",
                  }}>Deleted</span>
                </div>

                {doc.expiry_date && (
                  <div className="doc-meta" style={{ marginBottom: "0.75rem" }}>
                    <FaCalendarAlt style={{ fontSize: "0.65rem" }} />
                    <span style={{ color: "var(--c-text-3)" }}>
                      {new Date(doc.expiry_date).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}
                    </span>
                  </div>
                )}

                {doc.file_name && (
                  <div className="doc-filename" style={{ marginBottom: "0.75rem", paddingBottom: "0.65rem", borderBottom: "1px solid var(--c-border)" }}>
                    {doc.file_name}
                  </div>
                )}

                <div style={{ display: "flex", gap: "0.4rem" }}>
                  {canEdit && (
                    <button
                      className="btn btn-sm d-flex align-items-center justify-content-center gap-1"
                      onClick={() => handleRestore(doc.id)}
                      disabled={!!busy}
                      style={{ flex: 1, background: "var(--c-success-alpha)", border: "1px solid rgba(34,197,94,0.25)", color: "var(--c-success)" }}
                    >
                      {busy === `restore-${doc.id}` ? <FaSpinner className="spin" /> : <FaUndo style={{ fontSize: "0.7rem" }} />}
                      Restore
                    </button>
                  )}
                  {canDelete && (
                    <button
                      className="btn btn-sm d-flex align-items-center justify-content-center gap-1"
                      onClick={() => handleForceDelete(doc.id)}
                      disabled={!!busy}
                      style={{ flex: 1, background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)", color: "var(--c-danger)" }}
                    >
                      {busy === `delete-${doc.id}` ? <FaSpinner className="spin" /> : <FaTimesCircle style={{ fontSize: "0.7rem" }} />}
                      Delete Forever
                    </button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {confirm && (
        <ConfirmModal
          {...confirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
