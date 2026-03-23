import React, { useState } from "react";
import { Link } from "react-router-dom";
import { API } from "../services/api";
import "./AuthLogin.css";

function StaffLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const res = await API.post("/authority/login", { email, password });
      localStorage.setItem("authorityToken", res.data.token);
      if (res.data.authority?.department) {
        localStorage.setItem("staffDepartment", res.data.authority.department);
      }
      localStorage.setItem("staffEmail", email);
      window.location.href = "/staff-dashboard";
    } catch (error) {
      const serverMessage = error.response?.data?.message;
      setError(serverMessage || "Login Failed. Please try again.");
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

        <h2 className="auth-heading">Staff Login</h2>
        <p className="auth-sub">Sign in to manage and resolve complaints</p>

        {error && <div className="auth-error">{error}</div>}

        <form onSubmit={handleLogin} className="auth-form">
          <div className="form-group">
            <label className="form-label">Email Address</label>
            <input
              type="email"
              name="staffEmail"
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
              name="staffPassword"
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
          New authority?{" "}
          <Link to="/authority-register" className="auth-link">Register Here</Link>
        </p>

        <p className="auth-back">
          <Link to="/login" className="auth-link-muted">← Back to login options</Link>
        </p>
      </div>
    </div>
  );
}

export default StaffLogin;