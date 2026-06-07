import { useEffect, useState } from "react";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/api";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/ui/ConfirmModal";
import {
  FaFolder, FaPlus, FaSpinner, FaEdit, FaTrashAlt, FaStar
} from "react-icons/fa";

export default function Categories() {
  const { user } = useAuth();
  const isAdmin   = user?.role === "admin" && !!user?.business_id;
  const isStaff   = user?.role === "staff";
  const perm      = user?.permission || {};
  const canList   = !isStaff || !!perm.category_list;
  const canCreate = !isStaff || !!perm.category_create;
  const canEdit   = !isStaff || !!perm.category_edit;
  const canDelete = !isStaff || !!perm.category_delete;

  const [categories, setCategories] = useState([]);
  const [name,       setName]       = useState("");
  const [editingId,  setEditingId]  = useState(null);
  const [loading,    setLoading]    = useState(false);
  const [btnLoading, setBtnLoading] = useState(false);
  const [confirm,    setConfirm]    = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await API.get("/categories");
      setCategories(res.data?.data || res.data || []);
    } catch {
      toast.error("Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchCategories(); }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return toast.error("Category name is required");
    try {
      setBtnLoading(true);
      if (editingId) {
        await API.put(`/categories/${editingId}`, { name });
        toast.success("Category updated");
      } else {
        await API.post("/categories", { name });
        toast.success("Category created");
      }
      setName(""); setEditingId(null);
      fetchCategories();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setBtnLoading(false);
    }
  };

  const handleEdit = (cat) => {
    if (cat.is_default) return toast.info("The Default category cannot be edited");
    setName(cat.name);
    setEditingId(cat.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = (cat) => {
    if (cat.is_default) return toast.info("The Default category cannot be deleted");
    setConfirm({
      title: `Delete "${cat.name}"?`,
      message: "Documents in this category will become uncategorised. This cannot be undone.",
      confirmLabel: "Delete Category",
      confirmColor: "#ef4444",
      onConfirm: async () => {
        try {
          await API.delete(`/categories/${cat.id}`);
          toast.success("Category deleted");
          fetchCategories();
        } catch (err) {
          toast.error(err.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  const handleCancel = () => { setName(""); setEditingId(null); };

  return (
    <div>

      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Categories</h2>
          <p>Organise documents into logical groups</p>
        </div>
      </div>

      {/* ADD / EDIT FORM */}
      {(canCreate || canEdit) && <div className="section-card" style={{ marginBottom: "1rem" }}>
        <div className="section-card-header">
          <span className="section-card-title">
            {editingId
              ? <><FaEdit style={{ marginRight: 8, color: "var(--c-warning)", fontSize: "0.85rem" }} /> Edit Category</>
              : <><FaPlus style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.8rem" }} /> New Category</>}
          </span>
          {editingId && (
            <button className="btn btn-sm btn-outline-light" onClick={handleCancel}>Cancel</button>
          )}
        </div>
        <div className="section-card-body">
          <form onSubmit={handleSubmit}>
            <div className="row g-3 align-items-end">
              <div className="col-12 col-md-9">
                <label className="form-label">Category Name</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Legal Documents"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div className="col-12 col-md-3">
                <button
                  type="submit"
                  className={`btn w-100 d-flex align-items-center justify-content-center gap-2 ${editingId ? "btn-warning" : "btn-primary"}`}
                  disabled={btnLoading}
                  style={{ height: 42 }}
                >
                  {btnLoading
                    ? <><FaSpinner className="spin" /> {editingId ? "Saving…" : "Creating…"}</>
                    : editingId
                    ? <><FaEdit style={{ fontSize: "0.8rem" }} /> Update</>
                    : <><FaPlus style={{ fontSize: "0.8rem" }} /> Create</>}
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>}

      {/* LIST */}
      {canList && <div className="section-card">
        <div className="section-card-header">
          <span className="section-card-title">
            <FaFolder style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
            All Categories
          </span>
          <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
            {categories.length} total
          </span>
        </div>

        {loading ? (
          <div style={{ padding: "2.5rem", textAlign: "center", color: "var(--c-text-3)" }}>
            <FaSpinner className="spin" style={{ fontSize: "1.2rem", marginBottom: 8 }} />
            <p style={{ margin: 0, fontSize: "0.85rem" }}>Loading categories…</p>
          </div>
        ) : categories.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaFolder /></div>
            <h6>No categories yet</h6>
            <p>Create your first category using the form above.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th style={{ width: 48 }}>#</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Created</th>
                  {isAdmin && <th>Created By</th>}
                  {(canEdit || canDelete) && <th style={{ width: 140, textAlign: "right" }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {categories.map((item, index) => (
                  <tr key={item.id}>
                    <td style={{ color: "var(--c-text-3)" }}>{index + 1}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: 8,
                          background: item.is_default ? "var(--c-warning-alpha)" : "var(--c-primary-alpha)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {item.is_default
                            ? <FaStar style={{ color: "var(--c-warning)", fontSize: "0.7rem" }} />
                            : <FaFolder style={{ color: "var(--c-primary)", fontSize: "0.7rem" }} />}
                        </div>
                        <span style={{ fontWeight: 500 }}>{item.name}</span>
                      </div>
                    </td>
                    <td>
                      <span className={`badge ${item.is_default ? "bg-warning" : "bg-secondary"}`}>
                        {item.is_default ? "Default" : "Custom"}
                      </span>
                    </td>
                    <td style={{ color: "var(--c-text-3)", fontSize: "0.82rem" }}>
                      {item.created_at
                        ? new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })
                        : "—"}
                    </td>
                    {isAdmin && (
                      <td style={{ fontSize: "0.82rem" }}>
                        {item.created_by ? (
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            color: "var(--c-primary)",
                            background: "var(--c-primary-alpha)",
                            borderRadius: 5, padding: "2px 8px",
                          }}>
                            {item.created_by.name}
                          </span>
                        ) : (
                          <span style={{ color: "var(--c-text-3)" }}>—</span>
                        )}
                      </td>
                    )}
                    {(canEdit || canDelete) && (
                      <td>
                        <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
                          {canEdit && (
                            <button
                              className="btn btn-warning btn-sm d-flex align-items-center gap-1"
                              onClick={() => handleEdit(item)}
                              disabled={item.is_default}
                              style={{ opacity: item.is_default ? 0.35 : 1 }}
                            >
                              <FaEdit style={{ fontSize: "0.7rem" }} /> Edit
                            </button>
                          )}
                          {canDelete && (
                            <button
                              className="btn btn-sm d-flex align-items-center gap-1"
                              onClick={() => handleDelete(item)}
                              disabled={item.is_default}
                              style={{
                                background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)",
                                color: "var(--c-danger)", opacity: item.is_default ? 0.35 : 1,
                              }}
                            >
                              <FaTrashAlt style={{ fontSize: "0.65rem" }} /> Delete
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>}

      {confirm && (
        <ConfirmModal
          {...confirm}
          onClose={() => setConfirm(null)}
        />
      )}
    </div>
  );
}
