import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import "./CitizenProfileSettings.css";

function CitizenProfileSettings() {
  const navigate = useNavigate();
  const citizenEmail = localStorage.getItem("citizenEmail") || "";
  const avatarLetter = citizenEmail.charAt(0).toUpperCase() || "C";

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    password: "",
  });
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    // TODO: wire up API call here
    setSuccess("Profile updated successfully.");
    setTimeout(() => setSuccess(""), 4000);
  };

  return (
    <div className="cps-page">
      <div className="cps-page-header">
        <div>
          <h1 className="cps-page-title">Profile Settings</h1>
          <p className="cps-page-sub">Update your personal information</p>
        </div>
        <button className="cps-back-btn" onClick={() => navigate("/citizen-dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      <div className="cps-layout">
        {/* Avatar card */}
        <div className="cps-avatar-card">
          <div className="cps-avatar">{avatarLetter}</div>
          <div className="cps-avatar-email">{citizenEmail}</div>
          <div className="cps-avatar-role">Citizen</div>
        </div>

        {/* Form card */}
        <div className="cps-form-card">
          {success && <div className="cps-alert cps-alert-success">{success}</div>}
          {error   && <div className="cps-alert cps-alert-error">{error}</div>}

          <form onSubmit={handleSubmit} className="cps-form">
            <div className="cps-form-row">
              <div className="cps-form-group">
                <label className="cps-label">Full Name</label>
                <input type="text" name="name" placeholder="Enter your name"
                  value={formData.name} onChange={handleChange}
                  required className="cps-input" />
              </div>
              <div className="cps-form-group">
                <label className="cps-label">Phone Number</label>
                <input type="text" name="phone" placeholder="Enter phone number"
                  value={formData.phone} onChange={handleChange}
                  required className="cps-input" />
              </div>
            </div>

            <div className="cps-form-group">
              <label className="cps-label">Address</label>
              <input type="text" name="address" placeholder="Enter your address"
                value={formData.address} onChange={handleChange}
                required className="cps-input" />
            </div>

            <div className="cps-form-group">
              <label className="cps-label">New Password</label>
              <input type="password" name="password" placeholder="Leave blank to keep current"
                value={formData.password} onChange={handleChange}
                className="cps-input" />
            </div>

            <div className="cps-form-footer">
              <button type="submit" className="cps-save-btn">Save Changes</button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CitizenProfileSettings;