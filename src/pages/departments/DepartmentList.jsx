import { useEffect, useState } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import ConfirmModal from "../../components/ui/ConfirmModal";
import { useAuth } from "../../context/AuthContext";
import {
  FaBuilding, FaPlus, FaEdit, FaTrashAlt, FaEnvelope, FaStar, FaSpinner
} from "react-icons/fa";

export default function DepartmentList() {
  const { user } = useAuth();
  const isAdmin = user?.role === "admin" && !!user?.business_id;
  const [departments, setDepartments] = useState([]);
  const [name,        setName]        = useState("");
  const [email,       setEmail]       = useState("");
  const [editingId,   setEditingId]   = useState(null);
  const [submitting,  setSubmitting]  = useState(false);
  const [confirm,     setConfirm]     = useState(null);

  const fetchDepartments = async () => {
    try {
      const res = await API.get("/departments");
      setDepartments(res.data?.data || res.data || []);
    } catch {
      toast.error("Failed to load departments");
    }
  };

  useEffect(() => { fetchDepartments(); }, []);

  const handleSubmit = async () => {
    if (!name.trim()) return toast.error("Department name is required");
    try {
      setSubmitting(true);
      if (editingId) {
        await API.put(`/departments/${editingId}`, { name, email_notification: email });
        toast.success("Department updated");
      } else {
        await API.post("/departments", { name, email_notification: email });
        toast.success("Department created");
      }
      setName(""); setEmail(""); setEditingId(null);
      fetchDepartments();
    } catch (err) {
      toast.error(err.response?.data?.message || "Operation failed");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = (dept) => {
    if (dept.is_default) return toast.info("The default department cannot be deleted");
    setConfirm({
      title: `Delete "${dept.name}"?`,
      message: "This department will be permanently removed. This cannot be undone.",
      confirmLabel: "Delete Department",
      confirmColor: "#ef4444",
      onConfirm: async () => {
        try {
          await API.delete(`/departments/${dept.id}`);
          toast.success("Department deleted");
          fetchDepartments();
        } catch (err) {
          toast.error(err.response?.data?.message || "Delete failed");
        }
      },
    });
  };

  const handleEdit = (dept) => {
    setName(dept.name);
    setEmail(dept.email_notification || "");
    setEditingId(dept.id);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleCancel = () => { setName(""); setEmail(""); setEditingId(null); };

  return (
    <div>

      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Departments</h2>
          <p>Manage your organisation's departments and notification emails</p>
        </div>
      </div>

      {/* FORM */}
      <div className="section-card" style={{ marginBottom: "1rem" }}>
        <div className="section-card-header">
          <span className="section-card-title">
            {editingId
              ? <><FaEdit style={{ marginRight: 8, color: "var(--c-warning)", fontSize: "0.85rem" }} /> Edit Department</>
              : <><FaPlus style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.8rem" }} /> New Department</>}
          </span>
          {editingId && (
            <button className="btn btn-sm btn-outline-light" onClick={handleCancel}>Cancel</button>
          )}
        </div>
        <div className="section-card-body">
          <div className="row g-3">
            <div className="col-12 col-md-5">
              <label className="form-label">Department Name</label>
              <input
                className="form-control"
                placeholder="e.g. Human Resources"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="col-12 col-md-5">
              <label className="form-label">
                <FaEnvelope style={{ marginRight: 6, opacity: 0.6 }} />
                Notification Email <span style={{ color: "var(--c-text-3)", fontWeight: 400 }}>(optional)</span>
              </label>
              <input
                className="form-control"
                type="email"
                placeholder="hr-alerts@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              {email && (
                <p style={{ fontSize: "0.74rem", color: "var(--c-text-3)", margin: "4px 0 0" }}>
                  Expiry alerts will be sent to this address for documents in this department.
                </p>
              )}
            </div>
            <div className="col-12 col-md-2 d-flex align-items-end">
              <button
                className={`btn w-100 d-flex align-items-center justify-content-center gap-2 ${editingId ? "btn-warning" : "btn-primary"}`}
                onClick={handleSubmit}
                disabled={submitting}
                style={{ height: 42 }}
              >
                {submitting
                  ? <><FaSpinner className="spin" /> {editingId ? "Saving…" : "Creating…"}</>
                  : editingId
                  ? <><FaEdit style={{ fontSize: "0.8rem" }} /> Update</>
                  : <><FaPlus style={{ fontSize: "0.8rem" }} /> Create</>}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* TABLE */}
      <div className="section-card">
        <div className="section-card-header">
          <span className="section-card-title">
            <FaBuilding style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
            All Departments
          </span>
          <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
            {departments.length} total
          </span>
        </div>

        {departments.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaBuilding /></div>
            <h6>No departments found</h6>
            <p>Create your first department using the form above.</p>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="table table-hover">
              <thead>
                <tr>
                  <th style={{ width: 48 }}>#</th>
                  <th>Department</th>
                  <th>Notification Email</th>
                  <th>Type</th>
                  {isAdmin && <th>Created By</th>}
                  <th style={{ width: 150, textAlign: "right" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {departments.map((dept, index) => (
                  <tr key={dept.id}>
                    <td style={{ color: "var(--c-text-3)" }}>{index + 1}</td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <div style={{
                          width: 32, height: 32, borderRadius: 8,
                          background: dept.is_default ? "var(--c-warning-alpha)" : "var(--c-primary-alpha)",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {dept.is_default
                            ? <FaStar style={{ color: "var(--c-warning)", fontSize: "0.7rem" }} />
                            : <FaBuilding style={{ color: "var(--c-primary)", fontSize: "0.7rem" }} />}
                        </div>
                        <span style={{ fontWeight: 500 }}>{dept.name}</span>
                      </div>
                    </td>
                    <td>
                      {dept.email_notification ? (
                        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: "0.83rem", color: "var(--c-text-2)" }}>
                          <FaEnvelope style={{ fontSize: "0.7rem", color: "var(--c-info)", opacity: 0.7 }} />
                          {dept.email_notification}
                        </div>
                      ) : (
                        <span style={{ color: "var(--c-text-3)", fontSize: "0.83rem" }}>—</span>
                      )}
                    </td>
                    <td>
                      <span className={`badge ${dept.is_default ? "bg-warning" : "bg-secondary"}`}>
                        {dept.is_default ? "Default" : "Standard"}
                      </span>
                    </td>
                    {isAdmin && (
                      <td style={{ fontSize: "0.82rem" }}>
                        {dept.created_by ? (
                          <span style={{
                            display: "inline-flex", alignItems: "center", gap: 5,
                            color: "var(--c-primary)",
                            background: "var(--c-primary-alpha)",
                            borderRadius: 5, padding: "2px 8px",
                          }}>
                            {dept.created_by.name}
                          </span>
                        ) : (
                          <span style={{ color: "var(--c-text-3)" }}>—</span>
                        )}
                      </td>
                    )}
                    <td>
                      <div style={{ display: "flex", gap: "0.4rem", justifyContent: "flex-end" }}>
                        <button
                          className="btn btn-warning btn-sm d-flex align-items-center gap-1"
                          onClick={() => handleEdit(dept)}
                        >
                          <FaEdit style={{ fontSize: "0.7rem" }} /> Edit
                        </button>
                        <button
                          className="btn btn-sm d-flex align-items-center gap-1"
                          onClick={() => handleDelete(dept)}
                          disabled={dept.is_default}
                          style={{
                            background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)",
                            color: "var(--c-danger)", opacity: dept.is_default ? 0.35 : 1,
                          }}
                        >
                          <FaTrashAlt style={{ fontSize: "0.65rem" }} /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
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
