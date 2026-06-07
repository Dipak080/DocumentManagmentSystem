import { useEffect, useMemo, useRef, useState } from "react";
import { useSearchParams } from "react-router-dom";
import API from "../../api/api";
import { toast } from "react-toastify";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import {
  FaLock, FaFileAlt, FaFolder, FaUsers, FaSpinner,
  FaShieldAlt, FaChevronRight, FaSearch, FaTimes,
  FaChevronLeft,
} from "react-icons/fa";

const PER_PAGE = 12;

const AVATAR_COLORS = [
  "linear-gradient(135deg,#3b82f6,#1d4ed8)",
  "linear-gradient(135deg,#22c55e,#15803d)",
  "linear-gradient(135deg,#f59e0b,#b45309)",
  "linear-gradient(135deg,#8b5cf6,#6d28d9)",
  "linear-gradient(135deg,#ec4899,#be185d)",
];

function getInitials(name) {
  return (name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);
}
function getColor(name) {
  return AVATAR_COLORS[(name || "").charCodeAt(0) % AVATAR_COLORS.length];
}

const PAGES = [
  {
    label: "Documents",
    icon:  <FaFileAlt />,
    color: "#3b82f6",
    bg:    "rgba(59,130,246,0.1)",
    keys:  { view: "document_list", add: "document_create", edit: "document_edit", delete: "document_delete" },
  },
  {
    label: "Categories",
    icon:  <FaFolder />,
    color: "#f59e0b",
    bg:    "rgba(245,158,11,0.1)",
    keys:  { view: "category_list", add: "category_create", edit: "category_edit", delete: "category_delete" },
  },
  {
    label: "Users",
    icon:  <FaUsers />,
    color: "#22c55e",
    bg:    "rgba(34,197,94,0.1)",
    keys:  { view: "user_list", add: "user_create", edit: "user_edit", delete: "user_delete" },
  },
];

const COLS = [
  { key: "view",   label: "View"   },
  { key: "add",    label: "Add"    },
  { key: "edit",   label: "Edit"   },
  { key: "delete", label: "Delete" },
];

function Checkbox({ checked, saving, onChange }) {
  if (saving) return <FaSpinner className="spin" style={{ fontSize: "0.85rem", color: "var(--c-text-3)" }} />;
  return (
    <label style={{ cursor: "pointer", display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
      <input type="checkbox" checked={!!checked} onChange={onChange} style={{ display: "none" }} />
      <span style={{
        width: 22, height: 22, borderRadius: 6,
        border: checked ? "none" : "2px solid var(--c-border)",
        background: checked ? "var(--c-primary)" : "transparent",
        display: "flex", alignItems: "center", justifyContent: "center",
        transition: "all 0.15s ease", flexShrink: 0,
      }}>
        {checked && (
          <svg width="11" height="9" viewBox="0 0 11 9" fill="none">
            <path d="M1 4L4 7.5L10 1" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        )}
      </span>
    </label>
  );
}

export default function PermissionList() {
  const [users,      setUsers]      = useState([]);
  const [departments,setDepartments]= useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [saving,     setSaving]     = useState(null);
  const [loading,    setLoading]    = useState(true);

  // ── URL-BACKED FILTERS & PAGE ──
  const [searchParams, setSearchParams] = useSearchParams();

  const search     = searchParams.get("q")    || "";
  const filterDept = searchParams.get("dept") || "";
  const page       = Math.max(1, parseInt(searchParams.get("page") || "1", 10));

  const updateParams = (updates) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      Object.entries(updates).forEach(([k, v]) => {
        if (!v || v === 1 || v === "1") next.delete(k);
        else next.set(k, String(v));
      });
      return next;
    }, { replace: true });
  };

  const setSearch     = (v) => updateParams({ q: v,    page: null });
  const setFilterDept = (v) => updateParams({ dept: v, page: null });
  const setPage       = (p) => updateParams({ page: p });
  const clearFilters  = ()  => updateParams({ q: null, dept: null, page: null });

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await API.get("/permissions");
      const list = res.data?.data || res.data || [];
      setUsers(list);
    } catch {
      toast.error("Failed to load permissions");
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
      if (q && !u.name?.toLowerCase().includes(q)) return false;
      if (filterDept && String(u.department?.id) !== String(filterDept)) return false;
      return true;
    });
  }, [users, search, filterDept]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const safePage   = Math.min(page, totalPages);
  const paged      = filtered.slice((safePage - 1) * PER_PAGE, safePage * PER_PAGE);

  const hasFilters = search || filterDept;

  const selectedUser   = users.find((u) => u.id === selectedId) || null;
  const permPanelRef   = useRef(null);

  useEffect(() => {
    if (selectedId && permPanelRef.current) {
      setTimeout(() => {
        permPanelRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 50);
    }
  }, [selectedId]);

  const updatePermission = async (permissionId, field, value) => {
    const key = `${permissionId}-${field}`;
    try {
      setSaving(key);
      await API.put(`/permissions/${permissionId}`, { [field]: value });
      setUsers((prev) =>
        prev.map((u) =>
          u.permission?.id === permissionId
            ? { ...u, permission: { ...u.permission, [field]: value } }
            : u
        )
      );
    } catch {
      toast.error("Permission update failed");
      fetchUsers();
    } finally {
      setSaving(null);
    }
  };

  return (
    <div>

      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Permissions</h2>
          <p>
            {loading ? "Loading…" : `${filtered.length} of ${users.length} staff member${users.length !== 1 ? "s" : ""}`}
          </p>
        </div>
      </div>

      {/* ── STEP 1: USER SELECTION ── */}
      <div className="section-card" style={{ marginBottom: "1.25rem" }}>
        <div className="section-card-header">
          <span className="section-card-title">
            <FaUsers style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
            Step 1 — Select a User
          </span>
          {selectedUser && (
            <span style={{ fontSize: "0.78rem", color: "var(--c-success)", fontWeight: 500 }}>
              ✓ {selectedUser.name} selected
            </span>
          )}
        </div>

        {/* ── SEARCH + FILTER BAR ── */}
        {!loading && users.length > 0 && (
          <div style={{
            padding: "0.65rem 1rem",
            borderBottom: "1px solid var(--c-border)",
            display: "flex", gap: "0.5rem", flexWrap: "wrap", alignItems: "center",
          }}>
            {/* SEARCH */}
            <div style={{
              display: "flex", alignItems: "center",
              flex: "1 1 180px", minWidth: 150, height: 36,
              border: "1px solid var(--c-border)",
              borderRadius: "var(--r-sm)",
              background: "var(--c-surface)",
              transition: "border-color 0.15s",
            }}
              onFocusCapture={(e) => { e.currentTarget.style.borderColor = "var(--c-primary)"; e.currentTarget.style.boxShadow = "0 0 0 3px var(--c-primary-alpha)"; }}
              onBlurCapture={(e)  => { e.currentTarget.style.borderColor = "var(--c-border)";  e.currentTarget.style.boxShadow = "none"; }}
            >
              <FaSearch style={{ flexShrink: 0, marginLeft: 10, color: "var(--c-text-3)", fontSize: "0.72rem", pointerEvents: "none" }} />
              <input
                placeholder="Search by name…"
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
                  flexShrink: 0, marginRight: 7, background: "none", border: "none",
                  color: "var(--c-text-3)", cursor: "pointer", padding: "2px",
                  display: "flex", alignItems: "center",
                }}>
                  <FaTimes style={{ fontSize: "0.68rem" }} />
                </button>
              )}
            </div>

            {/* DEPARTMENT FILTER */}
            {departments.length > 0 && (
              <select
                className="form-select"
                value={filterDept}
                onChange={(e) => setFilterDept(e.target.value)}
                style={{ flex: "0 1 160px", minWidth: 130, height: 36, fontSize: "0.82rem" }}
              >
                <option value="">All Departments</option>
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>{d.name}</option>
                ))}
              </select>
            )}

            {/* CLEAR */}
            {hasFilters && (
              <button
                onClick={clearFilters}
                style={{
                  flexShrink: 0, height: 36, padding: "0 0.75rem",
                  background: "var(--c-danger-alpha)",
                  border: "1px solid rgba(239,68,68,0.2)",
                  borderRadius: "var(--r-sm)",
                  color: "var(--c-danger)", fontSize: "0.78rem", fontWeight: 600,
                  cursor: "pointer", display: "flex", alignItems: "center", gap: "0.3rem",
                }}
              >
                <FaTimes style={{ fontSize: "0.65rem" }} /> Clear
              </button>
            )}
          </div>
        )}

        {/* ── USER LIST ── */}
        {loading ? (
          <div style={{ padding: "0.75rem 1rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
            {Array(6).fill(0).map((_, i) => (
              <div key={i} style={{
                display: "flex", alignItems: "center", gap: "0.75rem",
                padding: "0.65rem 0.9rem",
                borderRadius: "var(--r-md)",
                border: "1px solid var(--c-border)",
                background: "var(--c-surface-2)",
              }}>
                <Skeleton width={36} height={36} borderRadius={9} />
                <div style={{ flex: 1 }}>
                  <Skeleton width="45%" height={13} />
                  <Skeleton width="30%" height={11} style={{ marginTop: 5 }} />
                </div>
                <Skeleton width={40} height={20} borderRadius={10} />
              </div>
            ))}
          </div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon"><FaLock /></div>
            <h6>No staff users found</h6>
            <p>Add team members first, then manage their permissions here.</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state" style={{ padding: "2rem" }}>
            <div className="empty-state-icon"><FaSearch /></div>
            <h6>No users match your search</h6>
            <p>Try a different name or department.</p>
            <button className="btn btn-outline-light btn-sm mt-2" onClick={clearFilters}>
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            <div style={{ padding: "0.75rem 1rem", display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {paged.map((user) => {
                const isSelected = selectedId === user.id;
                return (
                  <div
                    key={user.id}
                    onClick={() => setSelectedId(isSelected ? null : user.id)}
                    style={{
                      display: "flex", alignItems: "center", gap: "0.75rem",
                      padding: "0.65rem 0.9rem",
                      borderRadius: "var(--r-md)",
                      border: isSelected ? "1px solid var(--c-primary)" : "1px solid var(--c-border)",
                      background: isSelected ? "var(--c-primary-alpha)" : "var(--c-surface-2)",
                      cursor: "pointer",
                      transition: "all 0.15s ease",
                    }}
                  >
                    <div style={{
                      width: 36, height: 36, borderRadius: 9,
                      background: getColor(user.name),
                      display: "flex", alignItems: "center", justifyContent: "center",
                      color: "#fff", fontSize: "0.75rem", fontWeight: 700, flexShrink: 0,
                    }}>
                      {getInitials(user.name)}
                    </div>

                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{
                        fontWeight: 600, fontSize: "0.88rem",
                        color: isSelected ? "var(--c-primary)" : "var(--c-text)",
                        whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis",
                      }}>
                        {user.name}
                      </div>
                      <div style={{ fontSize: "0.72rem", color: "var(--c-text-3)", marginTop: 1 }}>
                        {user.department?.name || "No department"}
                      </div>
                    </div>

                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem", flexShrink: 0 }}>
                      <span style={{
                        fontSize: "0.68rem", fontWeight: 600, padding: "2px 8px",
                        borderRadius: 20, background: "var(--c-primary-alpha)",
                        color: "var(--c-primary)",
                      }}>
                        Staff
                      </span>
                      <FaChevronRight style={{
                        fontSize: "0.65rem",
                        color: isSelected ? "var(--c-primary)" : "var(--c-text-3)",
                        transform: isSelected ? "rotate(90deg)" : "rotate(0deg)",
                        transition: "transform 0.2s ease",
                      }} />
                    </div>
                  </div>
                );
              })}
            </div>

            {/* ── PAGINATION ── */}
            {totalPages > 1 && (
              <div style={{
                display: "flex", alignItems: "center", justifyContent: "space-between",
                padding: "0.6rem 1rem",
                borderTop: "1px solid var(--c-border)",
                flexWrap: "wrap", gap: "0.5rem",
              }}>
                <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
                  {(safePage - 1) * PER_PAGE + 1}–{Math.min(safePage * PER_PAGE, filtered.length)} of {filtered.length}
                </span>

                <div style={{ display: "flex", alignItems: "center", gap: "0.3rem" }}>
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={safePage === 1}
                    style={{
                      width: 30, height: 30, borderRadius: "var(--r-sm)",
                      border: "1px solid var(--c-border)",
                      background: safePage === 1 ? "var(--c-surface-2)" : "var(--c-surface)",
                      color: safePage === 1 ? "var(--c-text-3)" : "var(--c-text-2)",
                      cursor: safePage === 1 ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <FaChevronLeft style={{ fontSize: "0.6rem" }} />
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
                        <span key={`el-${i}`} style={{ padding: "0 3px", color: "var(--c-text-3)", fontSize: "0.78rem" }}>…</span>
                      ) : (
                        <button
                          key={p}
                          onClick={() => setPage(p)}
                          style={{
                            minWidth: 30, height: 30, borderRadius: "var(--r-sm)",
                            border: p === safePage ? "1.5px solid var(--c-primary)" : "1px solid var(--c-border)",
                            background: p === safePage ? "var(--c-primary)" : "var(--c-surface)",
                            color: p === safePage ? "#fff" : "var(--c-text-2)",
                            fontWeight: p === safePage ? 700 : 400,
                            cursor: "pointer", fontSize: "0.78rem",
                            display: "flex", alignItems: "center", justifyContent: "center",
                          }}
                        >
                          {p}
                        </button>
                      )
                    )
                  }

                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={safePage === totalPages}
                    style={{
                      width: 30, height: 30, borderRadius: "var(--r-sm)",
                      border: "1px solid var(--c-border)",
                      background: safePage === totalPages ? "var(--c-surface-2)" : "var(--c-surface)",
                      color: safePage === totalPages ? "var(--c-text-3)" : "var(--c-text-2)",
                      cursor: safePage === totalPages ? "not-allowed" : "pointer",
                      display: "flex", alignItems: "center", justifyContent: "center",
                    }}
                  >
                    <FaChevronRight style={{ fontSize: "0.6rem" }} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* ── STEP 2: PERMISSION PANEL ── */}
      {selectedUser && (
        <div ref={permPanelRef} className="section-card fade-in">
          <div className="section-card-header">
            <span className="section-card-title">
              <FaShieldAlt style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
              Step 2 — Permissions for&nbsp;
              <span style={{ color: "var(--c-primary)" }}>{selectedUser.name}</span>
            </span>
            <span style={{ fontSize: "0.75rem", color: "var(--c-text-3)" }}>
              Changes save instantly
            </span>
          </div>

          <div style={{ padding: "0.25rem 0 0.5rem" }}>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--c-border)" }}>
                  <th style={{
                    padding: "0.6rem 1.5rem",
                    fontSize: "0.68rem", fontWeight: 700,
                    textTransform: "uppercase", letterSpacing: "0.07em",
                    color: "var(--c-text-3)", textAlign: "left", width: "40%",
                  }}>
                    Page / Module
                  </th>
                  {COLS.map((col) => (
                    <th key={col.key} style={{
                      padding: "0.6rem 0",
                      fontSize: "0.68rem", fontWeight: 700,
                      textTransform: "uppercase", letterSpacing: "0.07em",
                      color: "var(--c-text-3)", textAlign: "center",
                    }}>
                      {col.label}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {PAGES.map((page) => (
                  <tr key={page.label} style={{ borderBottom: "1px solid var(--c-border)" }}>
                    <td style={{ padding: "0.9rem 1.5rem" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: "0.6rem" }}>
                        <div style={{
                          width: 30, height: 30, borderRadius: 8,
                          background: page.bg, color: page.color,
                          display: "flex", alignItems: "center", justifyContent: "center",
                          fontSize: "0.75rem", flexShrink: 0,
                        }}>
                          {page.icon}
                        </div>
                        <span style={{ fontSize: "0.88rem", fontWeight: 500, color: "var(--c-text)" }}>
                          {page.label}
                        </span>
                      </div>
                    </td>
                    {COLS.map((col) => {
                      const field     = page.keys[col.key];
                      const savingKey = `${selectedUser.permission?.id}-${field}`;
                      const checked   = !!selectedUser.permission?.[field];
                      return (
                        <td key={col.key} style={{ textAlign: "center", padding: "0.9rem 0" }}>
                          <Checkbox
                            checked={checked}
                            saving={saving === savingKey}
                            onChange={(e) =>
                              updatePermission(selectedUser.permission?.id, field, e.target.checked)
                            }
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PROMPT when no user selected */}
      {!loading && users.length > 0 && !selectedUser && (
        <div style={{
          textAlign: "center", padding: "1.5rem",
          color: "var(--c-text-3)", fontSize: "0.85rem",
          border: "1px dashed var(--c-border)",
          borderRadius: "var(--r-lg)",
        }}>
          <FaLock style={{ fontSize: "1.4rem", marginBottom: "0.5rem", opacity: 0.35, display: "block", margin: "0 auto 0.5rem" }} />
          Select a user above to view and edit their permissions
        </div>
      )}

    </div>
  );
}
