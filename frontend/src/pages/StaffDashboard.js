import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getStaffToken } from "../services/api";
import "./StaffDashboard.css";

const STATUS_STYLE = {
  "Pending":          { bg: "#fef3c7", color: "#92400e" },
  "In Progress":      { bg: "#dbeafe", color: "#1e40af" },
  "Resolved":         { bg: "#d1fae5", color: "#065f46" },
  "Reported as Fake": { bg: "#fee2e2", color: "#991b1b" },
  "Rejected":         { bg: "#fee2e2", color: "#991b1b" },
};

function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] || { bg: "#f1f5f9", color: "#6b7280" };
  return (
    <span className="sd-badge" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

function StaffDashboard() {
  const navigate = useNavigate();
  const [pendingComplaints, setPendingComplaints] = useState([]);
  const [resolvedComplaints, setResolvedComplaints] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [newNotifCount, setNewNotifCount] = useState(0);
  const [activeTab, setActiveTab] = useState("pending");

  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  const staffEmail = localStorage.getItem("staffEmail") || "";
  const staffDept  = localStorage.getItem("staffDepartment") || "Staff";
  const avatarLetter = staffEmail.charAt(0).toUpperCase() || "S";

  const fetchStaffNotifications = async () => {
    const token = getStaffToken();
    if (!token) return;
    try {
      const res = await API.get("/notifications/staff", authHeader(token));
      const list = res.data || [];
      const mapped = list.map((n) => ({
        id: n._id,
        complaintId: n.complaintId,
        message: n.message,
        date: new Date(n.createdAt).toLocaleDateString(),
      }));
      setNotifications(mapped);
      setNewNotifCount(mapped.length);
    } catch {
      setNotifications([]);
    }
  };

  useEffect(() => {
    const token = getStaffToken();
    if (!token) { navigate("/staff-login"); return; }

    API.get("/complaints/department/list", authHeader(token))
      .then((res) => {
        const list = res.data || [];
        setPendingComplaints(list.filter((c) => c.status !== "Resolved"));
        setResolvedComplaints(list.filter((c) => c.status === "Resolved"));
        fetchStaffNotifications();
      })
      .catch(() => {
        setPendingComplaints([]);
        setResolvedComplaints([]);
      });
  }, [navigate]);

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

  const toggleNotifications = () => {
    const next = !showNotifications;
    setShowNotifications(next);
    setShowProfileMenu(false);
    if (next) { fetchStaffNotifications(); setNewNotifCount(0); }
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
    setShowNotifications(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("authorityToken");
    localStorage.removeItem("staffDepartment");
    localStorage.removeItem("staffEmail");
    navigate("/staff-login");
  };

  const openComplaint = (id) => navigate(`/staff-complaints/${id}`);
  const openNotification = (n) => navigate(`/staff-notifications?complaintId=${n.complaintId}`);

  const displayed = activeTab === "pending" ? pendingComplaints : resolvedComplaints;

  return (
    <div className="sd-root">

      {/* ── NAVBAR ── */}
      <header className="sd-navbar">
        <div className="sd-navbar-left">
          <div className="sd-logo-icon">PC</div>
          <div>
            <div className="sd-logo-title">Puthucode</div>
            <div className="sd-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <div className="sd-navbar-center">
          <span className="sd-dept-tag">{staffDept}</span>
        </div>

        <div className="sd-navbar-right">

          {/* Bell */}
          <div ref={notificationRef} className="sd-icon-wrap">
            <button className="sd-icon-btn" onClick={toggleNotifications} type="button">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
                fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
                <path d="M13.73 21a2 2 0 01-3.46 0"/>
              </svg>
              {newNotifCount > 0 && (
                <span className="sd-notif-badge">{newNotifCount > 9 ? "9+" : newNotifCount}</span>
              )}
            </button>

            {showNotifications && (
              <div className="sd-notif-dropdown">
                <div className="sd-notif-header">
                  <span className="sd-notif-title">Notifications</span>
                  {notifications.length > 0 && (
                    <span className="sd-notif-count">{notifications.length}</span>
                  )}
                </div>
                <div className="sd-notif-body">
                  {notifications.length === 0 ? (
                    <div className="sd-notif-empty">
                      <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"
                        fill="none" stroke="#d1d5db" strokeWidth="1.5">
                        <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
                        <path d="M13.73 21a2 2 0 01-3.46 0"/>
                      </svg>
                      <p>No new notifications</p>
                    </div>
                  ) : (
                    notifications.map((n) => (
                      <button key={n.id} className="sd-notif-item" onClick={() => openNotification(n)} type="button">
                        <div className="sd-notif-dot" />
                        <div className="sd-notif-content">
                          <div className="sd-notif-msg">{n.message}</div>
                          <div className="sd-notif-date">{n.date}</div>
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Avatar */}
          <div ref={profileRef} className="sd-icon-wrap">
            <button className="sd-avatar-btn" onClick={toggleProfileMenu} type="button">
              {avatarLetter}
            </button>

            {showProfileMenu && (
              <div className="sd-profile-dropdown">
                <div className="sd-profile-header">
                  <div className="sd-profile-avatar">{avatarLetter}</div>
                  <div className="sd-profile-email">{staffEmail}</div>
                  <div className="sd-profile-dept">{staffDept}</div>
                </div>
                <div className="sd-profile-divider" />
                <button className="sd-profile-item" onClick={() => navigate("/staff-profile")} type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <circle cx="12" cy="12" r="3"/>
                    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
                  </svg>
                  Profile Settings
                </button>
                <div className="sd-profile-divider" />
                <button className="sd-profile-item sd-logout" onClick={handleLogout} type="button">
                  <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                    fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4"/>
                    <polyline points="16 17 21 12 16 7"/>
                    <line x1="21" y1="12" x2="9" y2="12"/>
                  </svg>
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* ── MAIN ── */}
      <main className="sd-main">
        {/* Stats row */}
        <div className="sd-stats-row">
          <div className="sd-stat-card">
            <div className="sd-stat-num">{pendingComplaints.length}</div>
            <div className="sd-stat-label">Pending</div>
          </div>
          <div className="sd-stat-card">
            <div className="sd-stat-num">{pendingComplaints.filter(c => c.status === "In Progress").length}</div>
            <div className="sd-stat-label">In Progress</div>
          </div>
          <div className="sd-stat-card">
            <div className="sd-stat-num">{resolvedComplaints.length}</div>
            <div className="sd-stat-label">Resolved</div>
          </div>
          <div className="sd-stat-card">
            <div className="sd-stat-num">{pendingComplaints.length + resolvedComplaints.length}</div>
            <div className="sd-stat-label">Total</div>
          </div>
        </div>

        {/* Tab switcher */}
        <div className="sd-page-header">
          <h1 className="sd-page-title">Complaints</h1>
          <div className="sd-tabs">
            <button className={`sd-tab ${activeTab === "pending" ? "sd-tab-active" : ""}`}
              onClick={() => setActiveTab("pending")} type="button">
              Pending
              {pendingComplaints.length > 0 && (
                <span className="sd-tab-count">{pendingComplaints.length}</span>
              )}
            </button>
            <button className={`sd-tab ${activeTab === "resolved" ? "sd-tab-active" : ""}`}
              onClick={() => setActiveTab("resolved")} type="button">
              Resolved
              {resolvedComplaints.length > 0 && (
                <span className="sd-tab-count sd-tab-count-green">{resolvedComplaints.length}</span>
              )}
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="sd-card">
          {displayed.length === 0 ? (
            <div className="sd-empty">
              <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
                fill="none" stroke="#d1d5db" strokeWidth="1.5">
                <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
                <polyline points="14 2 14 8 20 8"/>
              </svg>
              <p>No {activeTab} complaints.</p>
            </div>
          ) : (
            <div className="sd-table-wrap">
              <table className="sd-table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Title</th>
                    <th>Ward / Area</th>
                    <th>Date</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {displayed.map((c, i) => (
                    <tr key={c._id}>
                      <td className="sd-num">{i + 1}</td>
                      <td className="sd-title-cell">{c.title}</td>
                      <td className="sd-muted">{c.wardNumber}{c.streetArea ? `, ${c.streetArea}` : ""}</td>
                      <td className="sd-muted">{new Date(c.createdAt).toLocaleDateString()}</td>
                      <td><StatusBadge status={c.status} /></td>
                      <td>
                        <button className="sd-view-btn" onClick={() => openComplaint(c._id)} type="button">
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

export default StaffDashboard;