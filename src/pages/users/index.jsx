import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import API from "../../api/api";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import ConfirmModal from "../../components/ui/ConfirmModal";
import {
  FaUsers, FaPlus, FaUser, FaEnvelope, FaPhone,
  FaBuilding, FaTrashAlt, FaSpinner, FaSearch, FaTimes,
  FaChevronLeft, FaChevronRight,
} from "react-icons/fa";

const PER_PAGE = 15;

const AVATAR_COLORS = [
  "linear-gradient(135deg,#3b82f6,#1d4ed8)",
  "linear-gradient(135deg,#22c55e,#15803d)",
  "linear-gradient(135deg,#f59e0b,#b45309)",
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#ec4899,#be185d)",
  "linear-gradient(135deg,#06b6d4,#0369a1)",
];

function getInitials(name) {
  return (name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}
function getColor(name) {
  return AVATAR_COLORS[(name || "").charCodeAt(0) % AVATAR_COLORS.length];
}

export default function UserList() {
  const { user: currentUser } = useAuth();
  const isAdmin   = currentUser?.role === "admin" && !!currentUser?.business_id;
  const isStaff   = currentUser?.role === "staff";
  const perm      = currentUser?.permission || {};
  const canList   = !isStaff || !!perm.user_list;
  const canCreate = !isStaff || !!perm.user_create;
  const canDelete = !isStaff || !!perm.user_delete;

  const [users,       setUsers]       = useState([]);
  const [departments, setDepartments] = useState([]);
  const [loading,     setLoading]     = useState(true);
  const [form,        setForm]        = useState({ name: "", email: "", phone: "", department_id: "" });
  const [submitting,  setSubmitting]  = useState(false);
  const [togglingId,  setTogglingId]  = useState(null);
  const [confirm,     setConfirm]     = useState(null);

  // ── URL-BACKED FILTERS & PAGE ──
  const [searchParams, setSearchParams] = useSearchParams();

  const search       = searchParams.get("q")      || "";
  const filterRole   = searchParams.get("role")   || "all";
  const filterDept   = searchParams.get("dept")   || "";
  const filterStatus = searchParams.get("status") || "all";
  const page         = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  const updateParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (!v || v === "all" || v === 1 || v === "1") next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    }, { replace: true });
  };

  const setSearch       = (v) => updateParams({ q: v,      page: null });
  const setFilterRole   = (v) => updateParams({ role: v,   page: null });
  const setFilterDept   = (v) => updateParams({ dept: v,   page: null });
  const setFilterStatus = (v) => updateParams({ status: v, page: null });
  const setPage         = (p) => updateParams({ page: p });
  const clearFilters    = ()  => updateParams({ q: null, role: null, dept: null, status: null, page: null });

  const hasFilters = search || filterRole !== "all" || filterDept || filterStatus !== "all";

  // ── DATA ──
  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/users");
      setUsers(res.data?.data || res.data || []);
    } catch {
      toast.error("Failed to load users");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
    API.get("/departments")
      .then((r) => setDepartments(r.data?.data || r.data || []))
      .catch(() => {});
  }, []);

  // ── FILTERED + PAGINATED ──
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return users.filter((u) => {
      if (q && !u.name?.toLowerCase().includes(q) &&
               !u.email?.toLowerCase().includes(q) &&
               !u.phone?.includes(q)) return false;
      if (filterRole !== "all" && u.role !== filterRole) return false;
      if (filterDept && String(u.department?.id) !== String(filterDept)) return false;
      if (filterStatus === "active"   &&  u.is_active === false) return false;
      if (filterStatus === "inactive" &&  u.is_active !== false) return false;
      return true;
    });
  }, [users, search, filterRole, filterDept, filterStatus]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage   = Math.min(page, totalPages);
  const paged      = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  // ── ACTIONS ──
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async () => {
    if (!form.name || !form.phone) return toast.error("Name and phone are required");
    try {
      setSubmitting(true);
      await API.post("/users", form);
      toast.success("User created successfully");
      setForm({ name: "", email: "", phone: "", department_id: "" });
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create user");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (user) => {
    try {
      setTogglingId(user.id);
      await API.put(`/users/${user.id}/toggle-active`);
      toast.success(`User ${user.is_active ? "deactivated" : "activated"}`);
      fetchUsers();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update user status");
    } finally {
      setTogglingId(null);
    }
  };

  const handleDelete = (user) => {
    setConfirm({
      title: `Delete "${user.name}"?`,
      message: "This user account will be permanently removed. This cannot be undone.",
      confirmLabel: "Delete User",
      confirmColor: "#ef4444",
      onConfirm: async () => {
        try {
          await API.delete(`/users/${user.id}`);
          toast.success("User deleted");
          fetchUsers();
        } catch (err) {
          toast.error(err.response?.data?.message || "Failed to delete user");
        }
      },
    });
  };

  return (
    <div>

      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Team Users</h2>
          <p>{loading ? "Loading…" : `${filtered.length} of ${users.length} user${users.length !== 1 ? "s" : ""}`}</p>
        </div>
      </div>

      {/* ── CREATE USER FORM ── */}
      {canCreate && (
        <div className="section-card" style={{ marginBottom: "1rem" }}>
          <div className="section-card-header">
            <span className="section-card-title">
              <FaPlus style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.8rem" }} />
              Add New User
            </span>
          </div>
          <div className="section-card-body">
            <div className="row g-3">
              <div className="col-12 col-md-6">
                <label className="form-label"><FaUser style={{ marginRight: 6, opacity: 0.6 }} /> Full Name</label>
                <input type="text" name="name" className="form-control" placeholder="John Doe"
                  value={form.name} onChange={handleChange} />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label"><FaEnvelope style={{ marginRight: 6, opacity: 0.6 }} /> Email Address</label>
                <input type="email" name="email" className="form-control" placeholder="john@company.com"
                  value={form.email} onChange={handleChange} />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label"><FaPhone style={{ marginRight: 6, opacity: 0.6 }} /> Phone Number</label>
                <input type="text" name="phone" className="form-control" placeholder="9876543210"
                  value={form.phone} onChange={handleChange} />
              </div>
              <div className="col-12 col-md-6">
                <label className="form-label"><FaBuilding style={{ marginRight: 6, opacity: 0.6 }} /> Department</label>
                <select name="department_id" className="form-select" value={form.department_id} onChange={handleChange}>
                  <option value="">— Select Department —</option>
                  {departments.map((dept) => (
                    <option key={dept.id} value={dept.id}>{dept.name}</option>
                  ))}
                </select>
              </div>
              <div className="col-12 col-md-6 d-flex align-items-end">
                <button
                  className="btn btn-primary w-100 d-flex align-items-center justify-content-center gap-2"
                  onClick={handleSubmit} disabled={submitting} style={{ height: 42 }}
                >
                  {submitting
                    ? <><FaSpinner className="spin" /> Creating…</>
                    : <><FaPlus style={{ fontSize: "0.75rem" }} /> Create User</>}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── USER TABLE ── */}
      {canList && <div className="section-card">
        <div className="section-card-header">
          <span className="section-card-title">
            <FaUsers style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
            Team Members
          </span>
          <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
            {loading ? "…" : `${filtered.length} / ${users.length}`}
          </span>
        </div>

        {/* ── SEARCH + FILTER BAR ── */}
        <div style={{
          padding: "0.75rem 1rem", borderBottom: "1px solid var(--c-border)",
          display: "flex", gap: "0.6rem", flexWrap: "wrap", alignItems: "center",
        }}>
          <div style={{
            display: "flex", alignItems: "center",
            flex: "1 1 200px", minWidth: 160, height: 38,
            border: "1px solid var(--c-border)", borderRadius: "var(--r-sm)",
            background: "var(--c-surface)", transition: "border-color 0.15s",
          }}
            onFocusCapture={(e) => { e.currentTarget.style.borderColor = "var(--c-primary)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--c-primary-alpha)"; }}
            onBlurCapture={(e)  => { e.currentTarget.style.borderColor = "var(--c-border)";  e.currentTarget.style.boxShadow = "none"; }}
          >
            <FaSearch style={{ flexShrink: 0, marginLeft: 10, color: "var(--c-text-3)", fontSize: "0.75rem", pointerEvents: "none" }} />
            <input
              placeholder="Search name, email, phone…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                flex: 1, border: "none", outline: "none", boxShadow: "none",
                background: "transparent", height: "100%",
                paddingLeft: "0.45rem", paddingRight: "0.4rem",
                fontSize: "0.82rem", color: "var(--c-text)",
              }}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{
                flexShrink: 0, marginRight: 8, background: "none", border: "none",
                color: "var(--c-text-3)", cursor: "pointer", padding: "2px",
                display: "flex", alignItems: "center",
              }}>
                <FaTimes style={{ fontSize: "0.72rem" }} />
              </button>
            )}
          </div>

          <select className="form-select" value={filterRole}
            onChange={(e) => setFilterRole(e.target.value)}
            style={{ flex: "0 1 130px", minWidth: 110, height: 38, fontSize: "0.82rem" }}>
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="staff">Staff</option>
          </select>

          {departments.length > 0 && (
            <select className="form-select" value={filterDept}
              onChange={(e) => setFilterDept(e.target.value)}
              style={{ flex: "0 1 160px", minWidth: 130, height: 38, fontSize: "0.82rem" }}>
              <option value="">All Departments</option>
              {departments.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
            </select>
          )}

          <select className="form-select" value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            style={{ flex: "0 1 130px", minWidth: 110, height: 38, fontSize: "0.82rem" }}>
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="inactive">Inactive</option>
          </select>

          {hasFilters && (
            <button onClick={clearFilters} style={{
              flexShrink: 0, height: 38, padding: "0 0.85rem",
              background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)",
              borderRadius: "var(--r-sm)", color: "var(--c-danger)",
              fontSize: "0.8rem", fontWeight: 600, cursor: "pointer",
              display: "flex", alignItems: "center", gap: "0.35rem",
            }}>
              <FaTimes style={{ fontSize: "0.7rem" }} /> Clear
            </button>
          )}
        </div>

        {/* ── TABLE ── */}
        {loading ? (
          <div className="table-responsive">
            <table className="table">
              <thead>
                <tr>
                  <th style={{ width: 48 }}>#</th><th>User</th><th>Phone</th>
                  <th>Department</th><th>Role</th>
                  {isAdmin && <th>Created By</th>}
                  {isAdmin   && <th style={{ textAlign: "center" }}>Active</th>}
                  {canDelete && <th style={{ width: 100 }}>Actions</th>}
                </tr>
              </thead>
              <tbody>
                {Array(8).fill(0).map((_, i) => (
                  <tr key={i}>
                    <td><Skeleton width={20} /></td>
                    <td>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                        <Skeleton width={34} height={34} borderRadius={9} />
                        <div>
                          <Skeleton width={120} height={13} />
                          <Skeleton width={80} height={11} style={{ marginTop: 4 }} />
                        </div>
                      </div>
                    </td>
                    <td><Skeleton width={90} /></td>
                    <td><Skeleton width={80} /></td>
                    <td><Skeleton width={50} height={20} borderRadius={4} /></td>
                    {isAdmin   && <td><Skeleton width={38} height={22} borderRadius={11} /></td>}
                    {canDelete && <td><Skeleton width={64} height={28} borderRadius={6} /></td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaUsers /></div>
            <h6>{users.length === 0 ? "No users yet" : "No users match your filters"}</h6>
            <p>{users.length === 0 ? "Add your first team member using the form above." : "Try adjusting your search or filters."}</p>
            {hasFilters && (
              <button className="btn btn-outline-light btn-sm mt-2" onClick={clearFilters}>Clear Filters</button>
            )}
          </div>
        ) : (
          <>
            <div className="table-responsive">
              <table className="table table-hover">
                <thead>
                  <tr>
                    <th style={{ width: 48 }}>#</th>
                    <th>User</th>
                    <th>Phone</th>
                    <th>Department</th>
                    <th>Role</th>
                    {isAdmin && <th>Created By</th>}
                    {isAdmin   && <th style={{ textAlign: "center" }}>Active</th>}
                    {canDelete && <th style={{ width: 100, textAlign: "right" }}>Actions</th>}
                  </tr>
                </thead>
                <tbody>
                  {paged.map((user, index) => (
                    <tr key={user.id}>
                      <td style={{ color: "var(--c-text-3)" }}>
                        {(safePage - 1) * PER_PAGE + index + 1}
                      </td>
                      <td>
                        <div style={{ display: "flex", alignItems: "center", gap: "0.65rem" }}>
                          <div className="user-initials" style={{ background: getColor(user.name), width: 34, height: 34, fontSize: "0.72rem" }}>
                            {getInitials(user.name)}
                          </div>
                          <div>
                            <div style={{ fontWeight: 500, fontSize: "0.88rem", lineHeight: 1.2 }}>{user.name}</div>
                            <div style={{ fontSize: "0.74rem", color: "var(--c-text-3)" }}>{user.email || "—"}</div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: "var(--c-text-2)", fontSize: "0.85rem" }}>{user.phone || "—"}</td>
                      <td style={{ color: "var(--c-text-2)", fontSize: "0.85rem" }}>
                        {user.department?.name || <span style={{ color: "var(--c-text-3)" }}>—</span>}
                      </td>
                      <td>
                        <span className={`badge ${user.role === "admin" ? "bg-primary" : user.role === "staff" ? "bg-info" : "bg-secondary"}`}>
                          {user.role}
                        </span>
                      </td>
                      {isAdmin && (
                        <td style={{ fontSize: "0.82rem" }}>
                          {user.created_by ? (
                            <span style={{
                              display: "inline-flex", alignItems: "center", gap: 5,
                              color: "var(--c-primary)",
                              background: "var(--c-primary-alpha)",
                              borderRadius: 5, padding: "2px 8px",
                            }}>
                              {user.created_by.name}
                            </span>
                          ) : (
                            <span style={{ color: "var(--c-text-3)" }}>—</span>
                          )}
                        </td>
                      )}
                      {isAdmin && (
                        <td style={{ textAlign: "center" }}>
                          {togglingId === user.id ? (
                            <FaSpinner className="spin" style={{ color: "var(--c-text-3)", fontSize: "0.9rem" }} />
                          ) : (
                            <label className="status-toggle" title={user.is_active ? "Deactivate user" : "Activate user"}>
                              <input type="checkbox" checked={user.is_active !== false}
                                onChange={() => handleToggleActive(user)} />
                              <span className="status-slider" />
                            </label>
                          )}
                        </td>
                      )}
                      {canDelete && (
                        <td>
                          <div style={{ display: "flex", justifyContent: "flex-end" }}>
                            <button className="btn btn-sm d-flex align-items-center gap-1"
                              onClick={() => handleDelete(user)}
                              style={{ background: "var(--c-danger-alpha)", border: "1px solid rgba(239,68,68,0.2)", color: "var(--c-danger)" }}>
                              <FaTrashAlt style={{ fontSize: "0.65rem" }} /> Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* ── PAGINATION ── */}
            {totalPages > 1 && (
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "0.75rem 1rem", borderTop: "1px solid var(--c-border)",
                flexWrap: "wrap", gap: "0.5rem",
              }}>
                <span style={{ fontSize: "0.8rem", color: "var(--c-text-3)" }}>
                  Showing {(safePage - 1) * PER_PAGE + 1}–{Math.min(safePage * PER_PAGE, filtered.length)} of {filtered.length}
                </span>
                <div style={{ display: "flex", alignItems: "center", gap: "0.35rem" }}>
                  <button onClick={() => setPage(safePage - 1)} disabled={safePage === 1}
                    style={{
                      width: 32, height: 32, borderRadius: "var(--r-sm)",
                      border: "1px solid var(--c-border)",
                      background: safePage === 1 ? "var(--c-surface-2)" : "var(--c-surface)",
                      color: safePage === 1 ? "var(--c-text-3)" : "var(--c-text-2)",
                      cursor: safePage === 1 ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                    <FaChevronLeft style={{ fontSize: "0.65rem" }} />
                  </button>

                  {Array.from({ length: totalPages }, (_, i) => i + 1)
                    .filter((p) => p === 1 || p === totalPages || Math.abs(p - safePage) <= 1)
                    .reduce((acc, p, idx, arr) => {
                      if (idx > 0 && p - arr[idx - 1] > 1) acc.push("…");
                      acc.push(p);
                      return acc;
                    }, [])
                    .map((p, i) =>
                      p === "…" ? (
                        <span key={`el-${i}`} style={{ padding: "0 4px", color: "var(--c-text-3)", fontSize: "0.8rem" }}>…</span>
                      ) : (
                        <button key={p} onClick={() => setPage(p)} style={{
                          minWidth: 32, height: 32, borderRadius: "var(--r-sm)",
                          border: p === safePage ? "1.5px solid var(--c-primary)" : "1px solid var(--c-border)",
                          background: p === safePage ? "var(--c-primary)" : "var(--c-surface)",
                          color: p === safePage ? "#fff" : "var(--c-text-2)",
                          fontWeight: p === safePage ? 700 : 400,
                          cursor: "pointer", fontSize: "0.82rem",
                          display: "flex", alignItems: "center", justifyContent: "center",
                        }}>
                          {p}
                        </button>
                      )
                    )
                  }

                  <button onClick={() => setPage(safePage + 1)} disabled={safePage === totalPages}
                    style={{
                      width: 32, height: 32, borderRadius: "var(--r-sm)",
                      border: "1px solid var(--c-border)",
                      background: safePage === totalPages ? "var(--c-surface-2)" : "var(--c-surface)",
                      color: safePage === totalPages ? "var(--c-text-3)" : "var(--c-text-2)",
                      cursor: safePage === totalPages ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}>
                    <FaChevronRight style={{ fontSize: "0.65rem" }} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>}

      {confirm && <ConfirmModal {...confirm} onClose={() => setConfirm(null)} />}
    </div>
  );
}
