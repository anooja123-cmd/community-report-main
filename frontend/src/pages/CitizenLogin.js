import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API } from "../services/api";
import "./AuthLogin.css";

function CitizenLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/auth/login", { email, password });
      localStorage.setItem("token", res.data.token);
      localStorage.setItem("citizenEmail", email);
      navigate("/citizen-dashboard");
    } catch (error) {
      const status = error?.response?.status;
      const serverMsg = error?.response?.data?.message;
      const networkMsg =
        error?.message === "Network Error"
          ? "Cannot connect to server. Start backend on http://localhost:5000"
          : error?.message;

      setError(
        serverMsg ||
          (status ? `Login failed (HTTP ${status}).` : "") ||
          networkMsg ||
          "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">PC</div>
          <div>
            <div className="auth-logo-title">Puthucode</div>
            <div className="auth-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <h2 className="auth-heading">Citizen Login</h2>
        <p className="auth-sub">Sign in to file and track your complaints</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="citizenEmail"
              autoComplete="off"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password</label>
            <input
              type="password"
              name="citizenPassword"
              autoComplete="new-password"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="form-input"
            />
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="auth-spinner"></span> : "Sign In"}
          </button>
        </form>

        <p className="auth-footer-text">
          Don't have an account?{" "}
          <Link to="/register" className="auth-link">Sign Up</Link>
        </p>

        <p className="auth-back">
          <Link to="/login" className="auth-link-muted">← Back to login options</Link>
        </p>
      </div>
    </div>
  );
}

export default CitizenLogin;
