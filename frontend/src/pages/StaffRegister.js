import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { API } from "../services/api";
import "./AuthLogin.css";

const EyeIcon = ({ open }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
    fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
    {open ? (
      <>
        <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z" />
        <circle cx="12" cy="12" r="3.2" />
      </>
    ) : (
      <>
        <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </>
    )}
  </svg>
);

function PasswordStrength({ password }) {
  const checks = [
    { label: "At least 8 characters", ok: password.length >= 8 },
    { label: "Uppercase letter", ok: /[A-Z]/.test(password) },
    { label: "Lowercase letter", ok: /[a-z]/.test(password) },
    { label: "Number", ok: /[0-9]/.test(password) },
    { label: "Special character", ok: /[^A-Za-z0-9]/.test(password) },
    { label: "No spaces", ok: password.length > 0 && !/\s/.test(password) },
  ];

  if (password.length === 0) return null;

  return (
    <div className="password-strength">
      <p className="strength-title">Password requirements:</p>
      <div className="strength-checks">
        {checks.map((c, i) => (
          <span key={i} className={`strength-check ${c.ok ? "ok" : "fail"}`}>
            {c.ok ? "✓" : "✗"} {c.label}
          </span>
        ))}
      </div>
    </div>
  );
}

function StaffRegister() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [certificate, setCertificate] = useState(null);
  const [certName, setCertName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    department: "",
    email: "",
    phone: "",
    employeeId: "",
    password: "",
    confirmPassword: "",
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const formatStaffId = (value) => {
    const upper = value.toUpperCase();
    const digits = upper.replace(/[^0-9]/g, "").slice(0, 3);
    if (upper.length === 0) return "";
    if (upper === "P") return "P";
    if (upper === "PT") return "PT";
    if (upper.startsWith("PTC")) return `PTC-STF-${digits}`;
    if (digits.length > 0) return `PTC-STF-${digits}`;
    return "";
  };

  const handleStaffIdChange = (e) => {
    setFormData((prev) => ({ ...prev, employeeId: formatStaffId(e.target.value) }));
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match.");
    }
    if (!certificate) {
      return setError("Please upload your department certificate.");
    }

    setLoading(true);
    try {
      const sendData = new FormData();
      sendData.append("name", formData.name);
      sendData.append("department", formData.department);
      sendData.append("email", formData.email);
      sendData.append("phone", formData.phone);
      sendData.append("employeeId", formData.employeeId);
      sendData.append("password", formData.password);
      sendData.append("certificate", certificate);

      await API.post("/authority/register", sendData, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setSuccess("Registration submitted! Waiting for admin approval.");
      setTimeout(() => navigate("/staff-login"), 2000);
    } catch (error) {
      setError(error.response?.data?.message || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const passwordMatch =
    formData.confirmPassword.length > 0 &&
    formData.password === formData.confirmPassword;
  const passwordMismatch =
    formData.confirmPassword.length > 0 &&
    formData.password !== formData.confirmPassword;

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">PC</div>
          <div>
            <div className="auth-logo-title">Puthucode</div>
            <div className="auth-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <h2 className="auth-heading">Staff Registration</h2>
        <p className="auth-sub">Register as an authority to manage complaints</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleRegister} className="auth-form" encType="multipart/form-data">

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter staff name"
                value={formData.name}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Department</label>
              <select
                name="department"
                value={formData.department}
                onChange={handleChange}
                required
                className="form-input form-select"
              >
                <option value="">Select Department</option>
                <option value="Waste Management / Sanitation">Waste Management / Sanitation</option>
                <option value="Road Maintenance">Road Maintenance</option>
                <option value="KSEB">KSEB</option>
                <option value="Water Supply">Water Supply</option>
                <option value="Public Health">Public Health</option>
                <option value="Public Property Maintenance">Public Property Maintenance</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="Enter phone number"
                value={formData.phone}
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Employee ID</label>
            <input
              type="text"
              name="employeeId"
              placeholder="PTC-STF-001"
              value={formData.employeeId}
              onChange={handleStaffIdChange}
              maxLength={11}
              required
              className="form-input"
            />
            <span className="form-hint">Format: PTC-STF-001</span>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="password-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showPassword} />
                </button>
              </div>
              <PasswordStrength password={formData.password} />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <div className="password-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Repeat your password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  className="form-input"
                />
                <button
                  type="button"
                  className="eye-btn"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  aria-label={showConfirmPassword ? "Hide password" : "Show password"}
                >
                  <EyeIcon open={showConfirmPassword} />
                </button>
              </div>
              {passwordMatch && (
                <span className="match-msg ok">✓ Passwords match</span>
              )}
              {passwordMismatch && (
                <span className="match-msg fail">✗ Passwords do not match</span>
              )}
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Department Certificate</label>
            <label className="file-upload-label">
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  const file = e.target.files[0];
                  setCertificate(file);
                  setCertName(file ? file.name : "");
                }}
                required
                className="file-input-hidden"
              />
              <span className="file-upload-btn">📎 Choose File</span>
              <span className="file-upload-name">
                {certName || "No file chosen"}
              </span>
            </label>
            <span className="form-hint">Accepted: PDF, JPG, PNG</span>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="auth-spinner"></span> : "Submit Registration"}
          </button>
        </form>

        <p className="auth-footer-text">
          Already registered?{" "}
          <Link to="/staff-login" className="auth-link">Login Here</Link>
        </p>

        <p className="auth-back">
          <Link to="/login" className="auth-link-muted">← Back to login options</Link>
        </p>
      </div>
    </div>
  );
}

export default StaffRegister;