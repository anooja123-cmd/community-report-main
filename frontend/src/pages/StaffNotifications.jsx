import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { API, authHeader, getStaffToken } from "../services/api";
import "./StaffNotifications.css";

const STATUS_STYLE = {
  "Pending":          { bg: "#fef3c7", color: "#92400e" },
  "In Progress":      { bg: "#dbeafe", color: "#1e40af" },
  "Resolved":         { bg: "#d1fae5", color: "#065f46" },
  "Reported as Fake": { bg: "#fee2e2", color: "#991b1b" },
};

function StaffNotifications() {
  const location = useLocation();
  const navigate = useNavigate();
  const [selected, setSelected] = useState(null);
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const token = getStaffToken();
    const params = new URLSearchParams(location.search);
    const complaintId = params.get("complaintId");

    if (complaintId && token) {
      setLoading(true);
      API.get(`/complaints/${complaintId}`, authHeader(token))
        .then((res) => {
          setComplaint(res.data);
          setSelected({
            message: `Complaint: ${res.data.title}`,
            date: new Date(res.data.createdAt).toLocaleDateString(),
          });
        })
        .catch(() => setComplaint(null))
        .finally(() => setLoading(false));
    }
  }, [location.search]);

  const s = complaint ? (STATUS_STYLE[complaint.status] || { bg: "#f1f5f9", color: "#6b7280" }) : null;

  return (
    <div className="sn-page">
      <div className="sn-page-header">
        <div>
          <h1 className="sn-page-title">Notifications</h1>
          <p className="sn-page-sub">Complaint updates assigned to your department</p>
        </div>
        <button className="sn-back-btn" onClick={() => navigate("/staff-dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      {loading && (
        <div className="sn-card sn-loading">
          <span className="sn-spinner" /> Loading notification details...
        </div>
      )}

      {selected && !loading && (
        <div className="sn-card sn-detail">
          <div className="sn-detail-header">
            <div className="sn-notif-dot-lg" />
            <div className="sn-detail-info">
              <div className="sn-detail-msg">{selected.message}</div>
              <div className="sn-detail-date">{selected.date}</div>
            </div>
          </div>

          {complaint && (
            <>
              <div className="sn-divider" />
              <div className="sn-complaint-grid">
                <div className="sn-complaint-item">
                  <span className="sn-label">Department</span>
                  <span className="sn-value">{complaint.department}</span>
                </div>
                <div className="sn-complaint-item">
                  <span className="sn-label">Status</span>
                  <span className="sn-badge" style={{ background: s.bg, color: s.color }}>
                    {complaint.status}
                  </span>
                </div>
                <div className="sn-complaint-item">
                  <span className="sn-label">Ward Number</span>
                  <span className="sn-value">{complaint.wardNumber}</span>
                </div>
                <div className="sn-complaint-item">
                  <span className="sn-label">Street / Area</span>
                  <span className="sn-value">{complaint.streetArea}</span>
                </div>
                <div className="sn-complaint-item sn-complaint-full">
                  <span className="sn-label">Landmark</span>
                  <span className="sn-value">{complaint.landmark}</span>
                </div>
              </div>
              <div className="sn-view-action">
                <button className="sn-view-btn"
                  onClick={() => navigate(`/staff-complaints/${complaint._id}`)} type="button">
                  View Full Complaint →
                </button>
              </div>
            </>
          )}
        </div>
      )}

      {!loading && !selected && (
        <div className="sn-card sn-empty">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
            fill="none" stroke="#d1d5db" strokeWidth="1.5">
            <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 01-3.46 0"/>
          </svg>
          <p>No notification selected.</p>
        </div>
      )}
    </div>
  );
}

export default StaffNotifications;