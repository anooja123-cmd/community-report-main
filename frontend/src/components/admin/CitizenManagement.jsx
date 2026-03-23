import React, { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getAdminToken } from "../../services/api";
import "./CitizenManagement.css";

const TABS = [
  { key: "all",      label: "All",      path: "/admin/approved-citizens" },
  { key: "pending",  label: "Pending",  path: "/admin/pending-citizens"  },
  { key: "approved", label: "Approved", path: "/admin/approved-citizens" },
  { key: "rejected", label: "Rejected", path: "/admin/rejected-citizens" },
];

const STATUS_STYLE = {
  approved: { bg: "#d1fae5", color: "#065f46" },
  pending:  { bg: "#fef3c7", color: "#92400e" },
  rejected: { bg: "#fee2e2", color: "#991b1b" },
};

function CitizenManagement() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("pending");
  const [citizens, setCitizens] = useState([]);
  const [loading, setLoading] = useState(false);
  const [toast, setToast] = useState({ show: false, type: "", msg: "" });

  const showToast = (type, msg) => {
    setToast({ show: true, type, msg });
    setTimeout(() => setToast({ show: false, type: "", msg: "" }), 3500);
  };

  // useCallback keeps the function stable so useEffect dependencies are clean
  const fetchCitizens = useCallback(async (currentTab) => {
    const token = getAdminToken();
    if (!token) { navigate("/admin-login"); return; }
    setLoading(true);
    try {
      const tabObj = TABS.find((t) => t.key === currentTab) || TABS[0];
      const res = await API.get(tabObj.path, authHeader(token));
      setCitizens(res.data);
    } catch {
      setCitizens([]);
    } finally {
      setLoading(false);
    }
  }, [navigate]);

  useEffect(() => {
    fetchCitizens(tab);
  }, [tab, fetchCitizens]);

  const handleApprove = async (userId, e) => {
    e.stopPropagation();
    const token = getAdminToken();
    if (!token) return;
    try {
      await API.put(`/admin/approve-citizen/${userId}`, {}, authHeader(token));
      showToast("success", "Citizen approved successfully.");
      fetchCitizens(tab);
    } catch {
      showToast("error", "Failed to approve citizen.");
    }
  };

  const handleReject = async (userId, e) => {
    e.stopPropagation();
    const token = getAdminToken();
    if (!token) return;
    try {
      await API.put(`/admin/reject-citizen/${userId}`, {}, authHeader(token));
      showToast("success", "Citizen rejected.");
      fetchCitizens(tab);
    } catch {
      showToast("error", "Failed to reject citizen.");
    }
  };

  return (
    <div className="acm-page">

      {toast.show && (
        <div className={`acm-toast acm-toast-${toast.type}`}>
          <span className="acm-toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      <div className="acm-header">
        <h1 className="acm-title">Citizen Management</h1>
        <p className="acm-sub">Review and manage citizen registrations</p>
      </div>

      <div className="acm-tabs">
        {TABS.map((t) => (
          <button key={t.key}
            className={`acm-tab ${tab === t.key ? "acm-tab-active" : ""}`}
            onClick={() => setTab(t.key)} type="button">
            {t.label}
          </button>
        ))}
      </div>

      <div className="acm-card">
        {loading ? (
          <div className="acm-loading"><span className="acm-spinner" /> Loading citizens...</div>
        ) : citizens.length === 0 ? (
          <div className="acm-empty">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
              fill="none" stroke="#d1d5db" strokeWidth="1.5">
              <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2"/>
              <circle cx="12" cy="7" r="4"/>
            </svg>
            <p>No {tab} citizens found.</p>
          </div>
        ) : (
          <div className="acm-table-wrap">
            <table className="acm-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Ward</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {citizens.map((user) => {
                  const s = STATUS_STYLE[user.status] || { bg: "#f1f5f9", color: "#6b7280" };
                  return (
                    <tr key={user._id}>
                      <td>
                        <div className="acm-citizen-name">
                          <div className="acm-avatar">
                            {user.name?.charAt(0).toUpperCase() || "C"}
                          </div>
                          <span>{user.name}</span>
                        </div>
                      </td>
                      <td className="acm-muted">{user.email}</td>
                      <td className="acm-muted">{user.phone || "—"}</td>
                      <td className="acm-muted">{user.wardNumber || "—"}</td>
                      <td>
                        <span className="acm-badge" style={{ background: s.bg, color: s.color }}>
                          {user.status}
                        </span>
                      </td>
                      <td>
                        <div className="acm-actions">
                          <a className="acm-btn acm-btn-view" href={`/verify-citizen/${user._id}`}>
                            View Details
                          </a>
                          {user.status === "pending" && (
                            <>
                              <button className="acm-btn acm-btn-approve"
                                onClick={(e) => handleApprove(user._id, e)} type="button">
                                Approve
                              </button>
                              <button className="acm-btn acm-btn-reject"
                                onClick={(e) => handleReject(user._id, e)} type="button">
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default CitizenManagement;
