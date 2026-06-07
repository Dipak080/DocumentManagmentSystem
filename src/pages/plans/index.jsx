import { useEffect, useState } from "react";
import API from "../../api/api";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import {
  FaRocket, FaCheckCircle, FaFileAlt, FaUsers,
  FaCloud, FaHeadset, FaShieldAlt, FaSpinner,
  FaBuilding, FaLock, FaBell, FaEnvelope, FaInfinity,
  FaCrown, FaStar, FaLeaf
} from "react-icons/fa";

const PLAN_META = {
  Free: {
    icon: <FaLeaf />,
    color: "#94a3b8",
    bg: "rgba(100,116,139,0.12)",
    border: "rgba(100,116,139,0.2)",
    chipClass: "plan-chip-free",
    description: "Perfect for getting started",
    features: [
      { icon: <FaFileAlt />,    text: "Up to 5 documents" },
      { icon: <FaBell />,       text: "Expiry notifications" },
      { icon: <FaShieldAlt />,  text: "Secure file storage" },
    ],
  },
  Individual: {
    icon: <FaStar />,
    color: "#06b6d4",
    bg: "rgba(6,182,212,0.12)",
    border: "rgba(6,182,212,0.22)",
    chipClass: "plan-chip-individual",
    description: "For personal professionals",
    features: [
      { icon: <FaFileAlt />,    text: "Up to 50 documents" },
      { icon: <FaCloud />,      text: "5 GB cloud storage" },
      { icon: <FaBell />,       text: "7, 3, 1-day notifications" },
      { icon: <FaEnvelope />,   text: "Email alerts" },
      { icon: <FaShieldAlt />,  text: "Priority security" },
    ],
  },
  Professional: {
    icon: <FaRocket />,
    color: "#f59e0b",
    bg: "rgba(245,158,11,0.12)",
    border: "rgba(245,158,11,0.22)",
    chipClass: "plan-chip-professional",
    description: "For growing teams",
    popular: true,
    features: [
      { icon: <FaFileAlt />,    text: "Up to 200 documents" },
      { icon: <FaCloud />,      text: "20 GB cloud storage" },
      { icon: <FaBell />,       text: "7, 3, 1-day & day-of notifications" },
      { icon: <FaEnvelope />,   text: "Priority email support" },
      { icon: <FaShieldAlt />,  text: "Advanced security" },
      { icon: <FaHeadset />,    text: "Priority support" },
    ],
  },
  Business: {
    icon: <FaCrown />,
    color: "#3b82f6",
    bg: "rgba(59,130,246,0.12)",
    border: "rgba(59,130,246,0.22)",
    chipClass: "plan-chip-business",
    description: "Full organisational control",
    features: [
      { icon: <FaInfinity />,   text: "Unlimited documents" },
      { icon: <FaCloud />,      text: "Unlimited storage" },
      { icon: <FaBuilding />,   text: "Department management" },
      { icon: <FaUsers />,      text: "Team user management" },
      { icon: <FaLock />,       text: "Role-based permissions" },
      { icon: <FaEnvelope />,   text: "Per-department email alerts" },
      { icon: <FaBell />,       text: "Full expiry notification suite" },
      { icon: <FaHeadset />,    text: "24/7 dedicated support" },
      { icon: <FaShieldAlt />,  text: "Enterprise-grade security" },
    ],
  },
};

export default function UpgradePlan() {
  const [plans,     setPlans]     = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [upgrading, setUpgrading] = useState(null);
  const { user } = useAuth();

  useEffect(() => { fetchPlans(); }, []);

  const fetchPlans = async () => {
    try {
      const res = await API.get("/plans");
      setPlans(Array.isArray(res.data) ? res.data : res.data?.data || []);
    } catch {
      toast.error("Failed to load plans");
    } finally {
      setLoading(false);
    }
  };

  const handleUpgrade = async (plan) => {
    const currentPlanName = user?.plan?.name || user?.plan;
    if (currentPlanName === plan.name) return toast.info("You are already on this plan");
    try {
      setUpgrading(plan.id);
      await API.post("/upgrade-plan", { plan_id: plan.id });
      toast.success(`Switched to ${plan.name} plan! Refreshing…`);
      setTimeout(() => window.location.reload(), 1500);
    } catch (err) {
      toast.error(err.response?.data?.message || "Upgrade failed. Please try again.");
      setUpgrading(null);
    }
  };

  const currentPlanName = (user?.plan?.name || user?.plan || "Free");

  const displayPlans = plans.length > 0 ? plans : [
    { id: "free",         name: "Free",         price: 0 },
    { id: "individual",   name: "Individual",   price: 299 },
    { id: "professional", name: "Professional", price: 799 },
    { id: "business",     name: "Business",     price: 1999 },
  ];

  return (
    <div>

      <div style={{ textAlign: "center", marginBottom: "2rem" }}>
        <h2 style={{ fontSize: "1.45rem", fontWeight: 700, color: "var(--c-text)", margin: "0 0 0.4rem" }}>
          Choose Your Plan
        </h2>
        <p style={{ fontSize: "0.83rem", color: "var(--c-text-3)", margin: 0 }}>
          Unlock more features as your needs grow. Upgrade or downgrade anytime.
        </p>
        <div style={{
          display: "inline-flex", alignItems: "center", gap: "0.5rem",
          marginTop: "0.85rem",
          background: "var(--c-surface-2)", border: "1px solid var(--c-border)",
          borderRadius: 20, padding: "5px 16px", fontSize: "0.8rem", color: "var(--c-text-2)",
        }}>
          Current plan:
          <span style={{ fontWeight: 700, color: "var(--c-primary)" }}>{currentPlanName}</span>
        </div>
      </div>

      {loading && (
        <div style={{ textAlign: "center", padding: "3rem", color: "var(--c-text-3)" }}>
          <FaSpinner className="spin" style={{ fontSize: "1.5rem" }} />
        </div>
      )}

      <div className="row g-3 justify-content-center">
        {!loading && displayPlans.map((plan) => {
          const meta = PLAN_META[plan.name] || PLAN_META.Free;
          const isCurrent = currentPlanName === plan.name;

          return (
            <div className="col-12 col-sm-6 col-lg-3" key={plan.id}>
              <div
                className={`plan-card ${isCurrent ? "plan-current" : ""}`}
                style={{
                  border: isCurrent
                    ? `1px solid ${meta.color}`
                    : meta.popular
                    ? `1px solid ${meta.border}`
                    : undefined,
                  background: isCurrent
                    ? `linear-gradient(160deg, ${meta.bg} 0%, var(--c-surface) 70%)`
                    : undefined,
                }}
              >

                {/* POPULAR BADGE */}
                {meta.popular && !isCurrent && (
                  <div className="plan-badge" style={{
                    background: `linear-gradient(135deg, ${meta.color}, #b45309)`,
                  }}>
                    <FaRocket style={{ marginRight: 4, fontSize: "0.6rem" }} />
                    Most Popular
                  </div>
                )}

                {/* CURRENT BADGE */}
                {isCurrent && (
                  <div style={{
                    position: "absolute", top: 14, right: 14,
                    background: meta.bg, border: `1px solid ${meta.border}`,
                    color: meta.color, borderRadius: 20, padding: "3px 12px",
                    fontSize: "0.7rem", fontWeight: 600,
                    display: "flex", alignItems: "center", gap: 4,
                  }}>
                    <FaCheckCircle style={{ fontSize: "0.6rem" }} /> Current
                  </div>
                )}

                {/* PLAN ICON + NAME */}
                <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", marginBottom: "0.65rem" }}>
                  <div style={{
                    width: 38, height: 38, borderRadius: 10,
                    background: meta.bg, color: meta.color,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: "1rem",
                  }}>
                    {meta.icon}
                  </div>
                  <div>
                    <div className="plan-name" style={{ marginBottom: 0 }}>{plan.name}</div>
                    <div style={{ fontSize: "0.7rem", color: "var(--c-text-3)", marginTop: 1 }}>{meta.description}</div>
                  </div>
                </div>

                {/* PRICE */}
                <div style={{ marginBottom: "1.15rem" }}>
                  <span className="plan-price" style={{ color: meta.color }}>
                    <sup style={{ color: meta.color }}>₹</sup>
                    {plan.price ?? 0}
                  </span>
                  <span className="plan-period">/ month</span>
                  {plan.price === 0 && (
                    <span style={{ marginLeft: 8, fontSize: "0.72rem", color: "var(--c-success)", background: "var(--c-success-alpha)", border: "1px solid rgba(34,197,94,0.2)", borderRadius: 4, padding: "1px 7px" }}>
                      Free forever
                    </span>
                  )}
                </div>

                <hr className="plan-divider" />

                {/* FEATURES */}
                <div style={{ flex: 1, marginBottom: "1.25rem" }}>
                  {meta.features.map((feat, fi) => (
                    <div className="plan-feature" key={fi}>
                      <span style={{ color: meta.color, fontSize: "0.75rem", flexShrink: 0 }}>
                        <FaCheckCircle />
                      </span>
                      <span style={{ fontSize: "0.82rem" }}>{feat.text}</span>
                    </div>
                  ))}
                </div>

                {/* CTA */}
                <button
                  className="btn w-100 d-flex align-items-center justify-content-center gap-2"
                  disabled={isCurrent || upgrading === plan.id}
                  onClick={() => handleUpgrade(plan)}
                  style={{
                    height: 42,
                    background: isCurrent ? "transparent" : meta.bg,
                    border: `1px solid ${meta.border}`,
                    color: isCurrent ? "var(--c-text-3)" : meta.color,
                    fontWeight: 600, fontSize: "0.82rem",
                  }}
                >
                  {upgrading === plan.id
                    ? <><FaSpinner className="spin" /> Upgrading…</>
                    : isCurrent
                    ? <><FaCheckCircle style={{ fontSize: "0.8rem" }} /> Current Plan</>
                    : <><FaRocket style={{ fontSize: "0.78rem" }} /> Select Plan</>}
                </button>

              </div>
            </div>
          );
        })}
      </div>

      {/* COMPARISON NOTE */}
      <div style={{
        marginTop: "2rem", textAlign: "center",
        padding: "1.1rem", background: "var(--c-surface-2)",
        border: "1px solid var(--c-border)", borderRadius: "var(--r-lg)",
      }}>
        <p style={{ margin: 0, fontSize: "0.8rem", color: "var(--c-text-3)" }}>
          All plans include SSL-encrypted storage and 7-day-before expiry email notifications.
          Business plan users receive per-department notification emails.
          Contact support to discuss enterprise pricing.
        </p>
      </div>

    </div>
  );
}
