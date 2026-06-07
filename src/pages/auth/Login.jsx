import { useEffect, useState, useRef } from "react";
import { sendOtp, verifyOtp } from "../../services/authService";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useAuth } from "../../context/AuthContext";
import {
  FaPhone, FaUser, FaEnvelope,
  FaKey, FaArrowRight, FaSpinner, FaFileAlt, FaRedo,
} from "react-icons/fa";

const RESEND_SECONDS = 60;

export default function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [step,      setStep]      = useState(1);
  const [phone,     setPhone]     = useState("");
  const [otp,       setOtp]       = useState("");
  const [isNewUser, setIsNewUser] = useState(false);
  const [name,      setName]      = useState("");
  const [email,     setEmail]     = useState("");
  const [loading,   setLoading]   = useState(false);
  const [resending, setResending] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const timerRef = useRef(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) navigate("/dashboard");
  }, [navigate]);

  // Clear timer on unmount
  useEffect(() => () => clearInterval(timerRef.current), []);

  const startCountdown = () => {
    setCountdown(RESEND_SECONDS);
    clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      setCountdown((c) => {
        if (c <= 1) { clearInterval(timerRef.current); return 0; }
        return c - 1;
      });
    }, 1000);
  };

  const handleSendOtp = async () => {
    if (!phone) return toast.error("Please enter your phone number");
    try {
      setLoading(true);
      const res = await sendOtp(phone);
      toast.success("OTP sent to your phone");
      setIsNewUser(res.data.is_new_user);
      setStep(2);
      startCountdown();
    } catch {
      toast.error("Failed to send OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    try {
      setResending(true);
      await sendOtp(phone);
      toast.success("OTP resent to your phone");
      setOtp("");
      startCountdown();
    } catch {
      toast.error("Failed to resend OTP. Please try again.");
    } finally {
      setResending(false);
    }
  };

  const handleVerifyOtp = async () => {
    if (!otp) return toast.error("Please enter the OTP");
    if (isNewUser && !name.trim()) return toast.error("Please enter your full name");

    try {
      setLoading(true);
      const res = await verifyOtp({ phone, otp, name, email });
      login({ token: res.data.token, user: res.data.user });
      toast.success(isNewUser ? "Account created! Welcome to DocuVault" : "Welcome back!");
      navigate("/dashboard");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid OTP. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card">

        {/* LOGO */}
        <div className="login-logo">
          <FaFileAlt style={{ color: "#fff" }} />
        </div>

        <h1 className="login-title">DocuVault</h1>
        <p className="login-subtitle">
          {step === 1
            ? "Enter your phone number to continue"
            : isNewUser
            ? "Create your account to get started"
            : "Enter the OTP sent to your phone"}
        </p>

        {/* STEP INDICATOR */}
        <div className="login-step-indicator">
          <div className={`login-step-dot ${step === 1 ? "active" : ""}`} />
          <div className={`login-step-dot ${step === 2 ? "active" : ""}`} />
        </div>

        {/* ── STEP 1: PHONE ── */}
        {step === 1 && (
          <div>
            <label className="form-label">
              <FaPhone style={{ marginRight: 6, opacity: 0.7 }} />
              Phone Number
            </label>
            <input
              className="form-control"
              placeholder="e.g. 9876543210"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleSendOtp()}
              style={{ marginBottom: "1.1rem" }}
            />

            <button
              className="btn btn-primary w-100 d-flex justify-content-center align-items-center gap-2"
              onClick={handleSendOtp}
              disabled={loading}
              style={{ height: 46 }}
            >
              {loading ? <><FaSpinner className="spin" /> Sending OTP…</> : <>Continue <FaArrowRight /></>}
            </button>
          </div>
        )}

        {/* ── STEP 2: OTP ── */}
        {step === 2 && (
          <div>
            <label className="form-label">
              <FaKey style={{ marginRight: 6, opacity: 0.7 }} />
              One-Time Password
            </label>
            <input
              className="form-control"
              placeholder="Enter 6-digit OTP"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && handleVerifyOtp()}
              style={{ marginBottom: "0.75rem", letterSpacing: "0.15em", fontSize: "1.1rem" }}
            />

            {/* RESEND ROW */}
            <div style={{
              display: "flex", alignItems: "center", justifyContent: "center",
              gap: "0.5rem", marginBottom: "1rem", minHeight: 28,
            }}>
              {countdown > 0 ? (
                <span style={{ fontSize: "0.78rem", color: "var(--c-text-3)" }}>
                  Resend OTP in{" "}
                  <span style={{
                    fontWeight: 700,
                    color: countdown <= 10 ? "var(--c-danger)" : "var(--c-primary)",
                    fontVariantNumeric: "tabular-nums",
                  }}>
                    {countdown}s
                  </span>
                </span>
              ) : (
                <button
                  type="button"
                  onClick={handleResendOtp}
                  disabled={resending}
                  style={{
                    background: "none", border: "none", cursor: "pointer", padding: 0,
                    fontSize: "0.78rem", fontWeight: 600, color: "var(--c-primary)",
                    display: "flex", alignItems: "center", gap: "0.35rem",
                    opacity: resending ? 0.6 : 1,
                  }}
                >
                  {resending
                    ? <><FaSpinner className="spin" style={{ fontSize: "0.7rem" }} /> Resending…</>
                    : <><FaRedo style={{ fontSize: "0.65rem" }} /> Resend OTP</>}
                </button>
              )}
            </div>

            {/* NEW USER EXTRA FIELDS */}
            {isNewUser && (
              <>
                <hr className="login-divider" />
                <p style={{
                  fontSize: "0.78rem", color: "var(--c-text-3)", margin: "0 0 0.9rem",
                  textAlign: "center", textTransform: "uppercase", letterSpacing: "0.05em",
                }}>
                  Complete your profile
                </p>

                <label className="form-label">
                  <FaUser style={{ marginRight: 6, opacity: 0.7 }} /> Full Name
                </label>
                <input
                  className="form-control"
                  placeholder="Your full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  style={{ marginBottom: "0.85rem" }}
                />

                <label className="form-label">
                  <FaEnvelope style={{ marginRight: 6, opacity: 0.7 }} /> Email Address
                  <span style={{ color: "var(--c-text-3)", fontWeight: 400, marginLeft: 4 }}>(optional)</span>
                </label>
                <input
                  className="form-control"
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  style={{ marginBottom: "1rem" }}
                />
              </>
            )}

            <button
              className="btn btn-success w-100 d-flex justify-content-center align-items-center gap-2"
              onClick={handleVerifyOtp}
              disabled={loading}
              style={{ height: 46, marginBottom: "0.75rem" }}
            >
              {loading
                ? <><FaSpinner className="spin" /> Verifying…</>
                : <>{isNewUser ? "Create Account" : "Sign In"} <FaArrowRight /></>}
            </button>

            <div style={{ textAlign: "center" }}>
              <button className="login-back" onClick={() => { setStep(1); clearInterval(timerRef.current); setCountdown(0); }}>
                ← Change phone number
              </button>
            </div>
          </div>
        )}

        <p style={{ textAlign: "center", fontSize: "0.73rem", color: "var(--c-text-3)", marginTop: "0.75rem", marginBottom: 0 }}>
          Secure document management platform
        </p>
      </div>
    </div>
  );
}
