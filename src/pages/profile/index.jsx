import { useEffect, useState } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import {
  FaUser, FaEnvelope, FaPhone, FaCheckCircle,
  FaSpinner, FaShieldAlt, FaFileAlt, FaBuilding
} from "react-icons/fa";

export default function Profile() {
  const { user, updateUser } = useAuth();

  const [name,    setName]    = useState("");
  const [email,   setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [stats,   setStats]   = useState(null);

  useEffect(() => {
    API.get("/profile").then((res) => {
      const u = res.data?.data || res.data;
      setName(u.name  || "");
      setEmail(u.email || "");
      setStats({ document_count: u.document_count, plan: u.plan });
    }).catch(() => {
      setName(user?.name  || "");
      setEmail(user?.email || "");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!name) return toast.error("Name is required");
    try {
      setLoading(true);
      const res = await API.put("/profile", { name, email });
      const updated = res.data?.data || res.data;
      updateUser({ ...user, ...updated });
      toast.success("Profile updated successfully");
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const planName    = stats?.plan?.name || user?.plan?.name || "Free";
  const docCount    = stats?.document_count ?? "—";
  const docLimit    = stats?.plan?.document_limit;
  const isUnlimited = !docLimit || docLimit >= 9999999;
  const usagePct    = (!isUnlimited && docLimit) ? Math.min(100, (docCount / docLimit) * 100) : 0;

  const initials = (user?.name || "U").split(" ").map((w) => w[0]).join("").toUpperCase().slice(0, 2);

  return (
    <div>
      <div className="page-header-row">
        <div className="page-title-block">
          <h2>Profile</h2>
          <p>Manage your account details</p>
        </div>
      </div>

      <div className="row g-3">

        {/* LEFT: AVATAR + PLAN INFO */}
        <div className="col-12 col-lg-4">

          {/* AVATAR CARD */}
          <div className="section-card" style={{ marginBottom: "1rem", textAlign: "center", padding: "1.75rem 1.25rem" }}>
            <div style={{
              width: 72, height: 72, borderRadius: "50%",
              background: "linear-gradient(135deg, var(--c-primary), #7c3aed)",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: "1.5rem", fontWeight: 700, color: "#fff",
              margin: "0 auto 1rem",
            }}>
              {initials}
            </div>
            <div style={{ fontWeight: 700, fontSize: "1rem", color: "var(--c-text)" }}>{user?.name}</div>
            <div style={{ fontSize: "0.78rem", color: "var(--c-text-3)", marginTop: 4 }}>{user?.email || user?.phone}</div>
            <div style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              marginTop: "0.85rem", padding: "4px 14px",
              background: "var(--c-primary-alpha)", border: "1px solid rgba(59,130,246,0.2)",
              borderRadius: 20, fontSize: "0.74rem", color: "var(--c-primary)", fontWeight: 600,
            }}>
              <FaShieldAlt style={{ fontSize: "0.65rem" }} />
              {user?.role === "admin" ? "Admin" : user?.role === "staff" ? "Staff" : planName}
            </div>
          </div>

          {/* PLAN USAGE CARD */}
          <div className="section-card">
            <div className="section-card-header">
              <span className="section-card-title">
                <FaFileAlt style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                Plan Usage
              </span>
            </div>
            <div style={{ padding: "1rem 1.25rem" }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: "0.5rem" }}>
                <span style={{ fontSize: "0.82rem", color: "var(--c-text-2)" }}>Documents</span>
                <span style={{ fontSize: "0.82rem", color: "var(--c-text-3)" }}>
                  {docCount} / {isUnlimited ? "∞" : docLimit}
                </span>
              </div>
              {!isUnlimited && (
                <div className="usage-bar-wrap">
                  <div className="usage-bar" style={{
                    width: `${usagePct}%`,
                    background: usagePct > 85 ? "var(--c-danger)" : usagePct > 60 ? "var(--c-warning)" : "var(--c-primary)",
                  }} />
                </div>
              )}
              <div style={{ fontSize: "0.75rem", color: "var(--c-text-3)", marginTop: "0.6rem" }}>
                Plan: <strong style={{ color: "var(--c-text-2)" }}>{planName}</strong>
                {user?.business_id && (
                  <span style={{ marginLeft: 8, display: "inline-flex", alignItems: "center", gap: 4 }}>
                    <FaBuilding style={{ fontSize: "0.65rem" }} /> Business workspace
                  </span>
                )}
              </div>
            </div>
          </div>

        </div>

        {/* RIGHT: EDIT FORM */}
        <div className="col-12 col-lg-8">
          <form onSubmit={handleSave}>

            <div className="section-card" style={{ marginBottom: "1.25rem" }}>
              <div className="section-card-header">
                <span className="section-card-title">
                  <FaUser style={{ marginRight: 8, color: "var(--c-primary)", fontSize: "0.85rem" }} />
                  Personal Information
                </span>
              </div>
              <div className="section-card-body">

                <div style={{ marginBottom: "1rem" }}>
                  <label className="form-label">
                    <FaUser style={{ marginRight: 6, opacity: 0.7 }} /> Full Name
                  </label>
                  <input className="form-control" value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" />
                </div>

                <div style={{ marginBottom: "1rem" }}>
                  <label className="form-label">
                    <FaEnvelope style={{ marginRight: 6, opacity: 0.7 }} /> Email Address
                  </label>
                  <input className="form-control" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
                </div>

                <div>
                  <label className="form-label">
                    <FaPhone style={{ marginRight: 6, opacity: 0.7 }} /> Phone Number
                  </label>
                  <input className="form-control" value={user?.phone || ""} disabled
                    style={{ opacity: 0.6, cursor: "not-allowed" }} />
                  <p style={{ fontSize: "0.73rem", color: "var(--c-text-3)", marginTop: 4, marginBottom: 0 }}>
                    Phone number cannot be changed as it is used for OTP login.
                  </p>
                </div>

              </div>
            </div>

            <button type="submit" className="btn btn-primary d-flex align-items-center gap-2"
              disabled={loading} style={{ height: 46, paddingInline: "1.75rem" }}>
              {loading
                ? <><FaSpinner className="spin" /> Saving…</>
                : <><FaCheckCircle style={{ fontSize: "0.85rem" }} /> Save Changes</>}
            </button>

          </form>
        </div>

      </div>
    </div>
  );
}
