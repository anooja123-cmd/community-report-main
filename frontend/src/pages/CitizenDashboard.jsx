import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getCitizenToken, multipartAuthHeader } from "../services/api";
import "./CitizenDashboard.css";

function CitizenDashboard() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [newNotifCount, setNewNotifCount] = useState(0);

  const [formData, setFormData] = useState({
    title: "",
    department: "",
    panchayath: "Puthucode",
    wardNumber: "",
    streetArea: "",
    landmark: "",
    description: "",
    image: null,
  });
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");

  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const citizenEmail = localStorage.getItem("citizenEmail") || "";
  const avatarLetter = citizenEmail.charAt(0).toUpperCase() || "C";

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (notificationRef.current && !notificationRef.current.contains(e.target))
        setShowNotifications(false);
      if (profileRef.current && !profileRef.current.contains(e.target))
        setShowProfileMenu(false);
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fetchNotifications = async () => {
    const token = getCitizenToken();
    if (!token) return;
    try {
      const res = await API.get("/notifications", authHeader(token));
      const msgs = (res.data || []);
      setNotifications(msgs);
      setNewNotifCount(msgs.length);
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const toggleNotifications = () => {
    const next = !showNotifications;
    setShowNotifications(next);
    setShowProfileMenu(false);
    if (next) {
      fetchNotifications();
      setNewNotifCount(0);
    }
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
    setShowNotifications(false);
  };

  const onProfileSettings = () => { setShowProfileMenu(false); navigate("/citizen-profile"); };
  const onMyComplaints = () => { setShowProfileMenu(false); navigate("/citizen-complaints"); };
  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("citizenEmail");
    navigate("/citizen-login");
  };

  const handleInputChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    if (errors[e.target.name]) setErrors({ ...errors, [e.target.name]: "" });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0] || null;
    setFormData({ ...formData, image: file });
    setImageName(file ? file.name : "");
    setImagePreview(file ? URL.createObjectURL(file) : "");
    if (errors.image) setErrors({ ...errors, image: "" });
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) newErrors.title = "Title is required";
    if (!formData.department) newErrors.department = "Department is required";
    if (!formData.wardNumber) newErrors.wardNumber = "Ward number is required";
    if (!formData.streetArea.trim()) newErrors.streetArea = "Street/Area is required";
    if (!formData.landmark.trim()) newErrors.landmark = "Landmark is required";
    if (!formData.description.trim()) newErrors.description = "Description is required";
    if (!formData.image) newErrors.image = "Image is required";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");
    if (!validateForm()) return;

    const token = getCitizenToken();
    if (!token) { navigate("/citizen-login"); return; }

    setLoading(true);
    const data = new FormData();
    data.append("title", formData.title);
    data.append("department", formData.department);
    data.append("panchayath", formData.panchayath);
    data.append("wardNumber", formData.wardNumber);
    data.append("streetArea", formData.streetArea);
    data.append("landmark", formData.landmark);
    data.append("description", formData.description);
    if (formData.image) data.append("image", formData.image);

    API.post("/complaints", data, multipartAuthHeader(token))
      .then((res) => {
        setComplaints([res.data, ...complaints]);
        setFormData({ title: "", department: "", panchayath: "Puthucode", wardNumber: "", streetArea: "", landmark: "", description: "", image: null });
        setImagePreview("");
        setImageName("");
        setErrors({});
        setLoading(false);
        setSuccessMessage("Complaint submitted successfully!");
        setTimeout(() => setSuccessMessage(""), 4000);
      })
      .catch((error) => {
        setLoading(false);
        const status = error?.response?.status;
        const serverMsg = error?.response?.data?.message;
        setErrorMessage(serverMsg || error?.message || "Submission failed. Please try again.");
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          navigate("/citizen-login");
        }
      });
  };

  return (
    <div className="cd-root">

      {/* ── TOP NAVBAR ── */}
      <header className="cd-navbar">
        <div className="cd-navbar-left">
          <div className="cd-logo-icon">PC</div>
          <div>
            <div className="cd-logo-title">Puthucode</div>
            <div className="cd-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <div className="cd-navbar-right">

          {/* Notification Bell */}
          <div ref={notificationRef} className="cd-icon-wrap">
            <button className="cd-icon-btn" onClick={toggleNotifications} type="button" aria-label="Notifications">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                <path d="M13.73 21a2 2 0 01-3.46 0" />
              </svg>
              {newNotifCount > 0 && (
                <span className="cd-notif-badge">{newNotifCount > 9 ? "9+" : newNotifCount}</span>
              )}
            </button>

            {/* Notification Dropdown */}
            {showNotifications && (
              <div className="cd-notif-dropdown">
                <div className="cd-notif-header">
                  <span className="cd-notif-title">Notifications</span>
                  {notifications.length > 0 && (
                    <span className="cd-notif-count">{notifications.length}</span>
                  )}
                </div>
                <div className="cd-notif-body">
                  {notifications.length === 0 ? (
                    <div className="cd-notif-empty">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"
                        fill="none" stroke="#d1d5db" strokeWidth="1.5">
                        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                        <path d="M13.73 21a2 2 0 01-3.46 0" />
                      </svg>
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    notifications.map((n, idx) => (
                      <div key={idx} className="cd-notif-item">
                        <div className="cd-notif-dot" />
                        <div className="cd-notif-msg">
                          {typeof n === "object" ? n.message : n}
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Profile Menu */}
          <div ref={profileRef} className="cd-icon-wrap">
            <button className="cd-avatar-btn" onClick={toggleProfileMenu} type="button" aria-label="Profile">
              {avatarLetter}
            </button>

            {showProfileMenu && (
              <div className="cd-profile-dropdown">
                <div className="cd-profile-header">
                  <div className="cd-profile-avatar">{avatarLetter}</div>
                  <div className="cd-profile-email">{citizenEmail}</div>
                </div>
                <div className="cd-profile-divider" />
                <button className="cd-profile-item" onClick={onMyComplaints} type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" />
                    <polyline points="10 9 9 9 8 9" />
                  </svg>
                  My Complaints
                </button>
                <button className="cd-profile-item" onClick={onProfileSettings} type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3" />
                    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                  </svg>
                  Profile Settings
                </button>
                <div className="cd-profile-divider" />
                <button className="cd-profile-item cd-logout" onClick={onLogout} type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                    <polyline points="16 17 21 12 16 7" />
                    <line x1="21" y1="12" x2="9" y2="12" />
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── PAGE CONTENT ── */}
      <main className="cd-main">
        <div className="cd-page-header">
          <h1 className="cd-page-title">Register a Complaint</h1>
          <p className="cd-page-sub">Fill in the details below to submit a new complaint to Puthucode Gram Panchayat.</p>
        </div>

        {successMessage && <div className="cd-alert cd-alert-success">{successMessage}</div>}
        {errorMessage && <div className="cd-alert cd-alert-error">{errorMessage}</div>}

        <div className="cd-card">
          <form onSubmit={handleSubmit} className="cd-form">

            {/* Row 1: Title + Department */}
            <div className="cd-form-row">
              <div className="cd-form-group">
                <label className="cd-label">Complaint Title</label>
                <input
                  type="text"
                  name="title"
                  placeholder="Brief title of the complaint"
                  value={formData.title}
                  onChange={handleInputChange}
                  className={`cd-input ${errors.title ? "cd-input-error" : ""}`}
                />
                {errors.title && <span className="cd-field-error">{errors.title}</span>}
              </div>

              <div className="cd-form-group">
                <label className="cd-label">Department</label>
                <select
                  name="department"
                  value={formData.department}
                  onChange={handleInputChange}
                  className={`cd-input cd-select ${errors.department ? "cd-input-error" : ""}`}
                >
                  <option value="">Select Department</option>
                  <option value="Waste Management / Sanitation">Waste Management / Sanitation</option>
                  <option value="Road Maintenance">Road Maintenance</option>
                  <option value="KSEB">KSEB</option>
                  <option value="Water Supply">Water Supply</option>
                  <option value="Public Health">Public Health</option>
                  <option value="Public Property Maintenance">Public Property Maintenance</option>
                </select>
                {errors.department && <span className="cd-field-error">{errors.department}</span>}
              </div>
            </div>

            {/* Location Section */}
            <div className="cd-section-label">📍 Location Details</div>

            <div className="cd-form-row cd-form-row-3">
              <div className="cd-form-group">
                <label className="cd-label">Panchayath</label>
                <select name="panchayath" value={formData.panchayath} onChange={handleInputChange}
                  disabled className="cd-input cd-select cd-disabled">
                  <option value="Puthucode">Puthucode</option>
                </select>
              </div>

              <div className="cd-form-group">
                <label className="cd-label">Ward</label>
                <select
                  name="wardNumber"
                  value={formData.wardNumber}
                  onChange={handleInputChange}
                  className={`cd-input cd-select ${errors.wardNumber ? "cd-input-error" : ""}`}
                >
                  <option value="">Select Ward</option>
                  <option value="THIRUVADI">Ward 1 - THIRUVADI</option>
                  <option value="KANAKKANNUR">Ward 2 - KANAKKANNUR</option>
                  <option value="MANAPPADAM">Ward 3 - MANAPPADAM</option>
                  <option value="ALINCHUVADU">Ward 4 - ALINCHUVADU</option>
                  <option value="CHANDHAPURA">Ward 5 - CHANDHAPURA</option>
                  <option value="THERUVU">Ward 6 - THERUVU</option>
                  <option value="THACHANADI">Ward 7 - THACHANADI</option>
                  <option value="ANJUMURI">Ward 8 - ANJUMURI</option>
                  <option value="GRAMAM">Ward 9 - GRAMAM</option>
                  <option value="APPAKKAD">Ward 10 - APPAKKAD</option>
                  <option value="KEEZHA">Ward 11 - KEEZHA</option>
                  <option value="VALAMKODE">Ward 12 - VALAMKODE</option>
                  <option value="KOTTARASSERY">Ward 13 - KOTTARASSERY</option>
                  <option value="THEKKEPOTTA">Ward 14 - THEKKEPOTTA</option>
                  <option value="PATTOLA">Ward 15 - PATTOLA</option>
                  <option value="AYYAPPANKUNNU">Ward 16 - AYYAPPANKUNNU</option>
                  <option value="Ward 17 - KARAPOTTA">Ward 17 - KARAPOTTA</option>
                  <option value="Ward 18 - MAATTUVAZHI">Ward 18 - MAATTUVAZHI</option>
                  <option value="Ward 19 - POORATHARA">Ward 19 - POORATHARA</option>
                </select>
                {errors.wardNumber && <span className="cd-field-error">{errors.wardNumber}</span>}
              </div>

              <div className="cd-form-group">
                <label className="cd-label">Street / Area Name</label>
                <input type="text" name="streetArea" placeholder="Enter street or area name"
                  value={formData.streetArea} onChange={handleInputChange}
                  className={`cd-input ${errors.streetArea ? "cd-input-error" : ""}`} />
                {errors.streetArea && <span className="cd-field-error">{errors.streetArea}</span>}
              </div>
            </div>

            <div className="cd-form-group">
              <label className="cd-label">Landmark</label>
              <input type="text" name="landmark" placeholder="Enter a nearby landmark"
                value={formData.landmark} onChange={handleInputChange}
                className={`cd-input ${errors.landmark ? "cd-input-error" : ""}`} />
              {errors.landmark && <span className="cd-field-error">{errors.landmark}</span>}
            </div>

            {/* Description */}
            <div className="cd-form-group">
              <label className="cd-label">Description</label>
              <textarea name="description" placeholder="Describe the issue in detail..."
                rows="4" value={formData.description} onChange={handleInputChange}
                className={`cd-input cd-textarea ${errors.description ? "cd-input-error" : ""}`} />
              {errors.description && <span className="cd-field-error">{errors.description}</span>}
            </div>

            {/* Image Upload */}
            <div className="cd-form-group">
              <label className="cd-label">Photo Evidence</label>
              <label className="cd-file-label">
                <input type="file" accept="image/*" onChange={handleImageChange} className="cd-file-hidden" />
                <span className="cd-file-btn">📎 Choose Image</span>
                <span className="cd-file-name">{imageName || "No file chosen"}</span>
              </label>
              {errors.image && <span className="cd-field-error">{errors.image}</span>}
              {imagePreview && (
                <div className="cd-image-preview">
                  <img src={imagePreview} alt="Preview" />
                </div>
              )}
            </div>

            {/* Submit */}
            <div className="cd-form-footer">
              <button type="submit" className="cd-submit-btn" disabled={loading}>
                {loading
                  ? <><span className="cd-spinner" /> Submitting...</>
                  : "Submit Complaint"}
              </button>
            </div>

          </form>
        </div>
      </main>
    </div>
  );
}

export default CitizenDashboard;