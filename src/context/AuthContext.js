import {
  createContext,
  useContext,
  useState,
  useEffect
} from "react";
import API from "../api/api";
import appConfig from "../config";

const AuthContext = createContext();

export const useAuth = () => useContext(AuthContext);

export default function AuthProvider({ children }) {

  const [user, setUser] = useState(null);

  const [loading, setLoading] = useState(true);

  // ============================================
  // LOAD USER — re-fetch fresh data from server
  // ============================================

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      setLoading(false);
      return;
    }

    API.get("/profile")
      .then((res) => {
        const freshUser = res.data?.data || res.data;
        if (freshUser) {
          localStorage.setItem("user", JSON.stringify(freshUser));
          setUser(freshUser);
        }
      })
      .catch(() => {
        // Token invalid — clear and force re-login
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        setUser(null);
      })
      .finally(() => setLoading(false));
  }, []);

  // ============================================
  // LOGIN
  // ============================================

  const login = (data) => {
    if (data.token) localStorage.setItem("token", data.token);
    if (data.user)  localStorage.setItem("user", JSON.stringify(data.user));
    setUser(data.user ?? null);
  };

  // ============================================
  // UPDATE USER
  // ============================================

  const updateUser = (newUser) => {
    if (newUser) localStorage.setItem("user", JSON.stringify(newUser));
    setUser(newUser ?? null);
  };

  // ============================================
  // LOGOUT
  // ============================================

  const logout = () => {

    localStorage.removeItem("token");

    localStorage.removeItem("user");

    setUser(null);

    window.location.href = `${appConfig.BASENAME}/login`;
  };

  // ============================================
  // LOADING SCREEN
  // ============================================

  if (loading) {

    return (
      <div style={{
        height: "100vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        background: "var(--c-bg, #f0f4ff)", gap: "0.75rem",
      }}>
        <div style={{
          width: 48, height: 48, borderRadius: 14,
          background: "linear-gradient(135deg, #6366f1, #a855f7)",
          display: "flex", alignItems: "center", justifyContent: "center",
          fontSize: "1.3rem", color: "#fff",
          boxShadow: "0 8px 24px rgba(99,102,241,0.3)",
        }}>
          ◆
        </div>
        <div style={{ fontSize: "0.85rem", color: "var(--c-text-3, #9ca3af)", fontWeight: 500 }}>
          Loading DocuVault…
        </div>
      </div>
    );
  }

  return (

    <AuthContext.Provider
      value={{

        user,

        setUser,

        login,

        logout,

        updateUser
      }}
    >

      {children}

    </AuthContext.Provider>
  );
}