import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, fileUrl, getCitizenToken } from "../services/api";
import "./CitizenComplaints.css";

const STATUS_STYLE = {
  "Pending":            { bg: "#fef3c7", color: "#92400e" },
  "In Progress":        { bg: "#dbeafe", color: "#1e40af" },
  "Resolved":           { bg: "#d1fae5", color: "#065f46" },
  "Rejected":           { bg: "#fee2e2", color: "#991b1b" },
  "Reported as Fake":   { bg: "#fee2e2", color: "#991b1b" },
};

function StatusBadge({ status }) {
  const s = STATUS_STYLE[status] || { bg: "#f1f5f9", color: "#6b7280" };
  return (
    <span className="cc-badge" style={{ background: s.bg, color: s.color }}>
      {status}
    </span>
  );
}

function CitizenComplaints() {
  const navigate = useNavigate();
  const [complaints, setComplaints] = useState([]);
  const [selectedComplaint, setSelectedComplaint] = useState(null);
  const [loadingDetails, setLoadingDetails] = useState(false);

  useEffect(() => {
    const token = getCitizenToken();
    if (!token) return;
    API.get("/complaints", authHeader(token))
      .then((res) => setComplaints(res.data))
      .catch(() => setComplaints([]));
  }, []);

  const viewDetails = (c) => {
    const token = getCitizenToken();
    if (!token) return;
    setLoadingDetails(true);
    API.get(`/complaints/${c._id}`, authHeader(token))
      .then((res) => setSelectedComplaint(res.data))
      .finally(() => setLoadingDetails(false));
  };

  return (
    <div className="cc-page">

      {/* Header */}
      <div className="cc-page-header">
        <div>
          <h1 className="cc-page-title">My Complaints</h1>
          <p className="cc-page-sub">View and track all your submitted complaints</p>
        </div>
        <button className="cc-back-btn" onClick={() => navigate("/citizen-dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      {/* Table Card */}
      <div className="cc-card">
        {complaints.length === 0 ? (
          <div className="cc-empty">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
              fill="none" stroke="#d1d5db" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z"/>
              <polyline points="14 2 14 8 20 8"/>
              <line x1="16" y1="13" x2="8" y2="13"/>
              <line x1="16" y1="17" x2="8" y2="17"/>
            </svg>
            <p>No complaints submitted yet.</p>
          </div>
        ) : (
          <div className="cc-table-wrap">
            <table className="cc-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c, i) => (
                  <tr key={c._id} className={selectedComplaint?._id === c._id ? "cc-row-active" : ""}>
                    <td className="cc-num">{i + 1}</td>
                    <td className="cc-title-cell">{c.title}</td>
                    <td>{c.department}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <button className="cc-view-btn" type="button" onClick={() => viewDetails(c)}>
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

      {/* Detail Panel */}
      {loadingDetails && (
        <div className="cc-card cc-loading">
          <span className="cc-spinner" /> Loading details...
        </div>
      )}

      {selectedComplaint && !loadingDetails && (
        <div className="cc-card cc-detail">
          <div className="cc-detail-header">
            <h2 className="cc-detail-title">{selectedComplaint.title}</h2>
            <div className="cc-detail-header-right">
              <StatusBadge status={selectedComplaint.status} />
              <button className="cc-close-btn" onClick={() => setSelectedComplaint(null)} type="button">✕</button>
            </div>
          </div>

          {selectedComplaint.status === "Reported as Fake" && (
            <div className="cc-fake-notice">
              ⚠️ This complaint was reported as fake by staff.
            </div>
          )}

          <div className="cc-detail-grid">
            <div className="cc-detail-item">
              <span className="cc-detail-label">Department</span>
              <span className="cc-detail-value">{selectedComplaint.department}</span>
            </div>
            <div className="cc-detail-item">
              <span className="cc-detail-label">Date Submitted</span>
              <span className="cc-detail-value">{new Date(selectedComplaint.createdAt).toLocaleDateString()}</span>
            </div>
            <div className="cc-detail-item">
              <span className="cc-detail-label">Ward Number</span>
              <span className="cc-detail-value">{selectedComplaint.wardNumber}</span>
            </div>
            <div className="cc-detail-item">
              <span className="cc-detail-label">Street / Area</span>
              <span className="cc-detail-value">{selectedComplaint.streetArea}</span>
            </div>
            <div className="cc-detail-item">
              <span className="cc-detail-label">Landmark</span>
              <span className="cc-detail-value">{selectedComplaint.landmark}</span>
            </div>
          </div>

          <div className="cc-detail-item cc-detail-full">
            <span className="cc-detail-label">Description</span>
            <span className="cc-detail-value">{selectedComplaint.description}</span>
          </div>

          {selectedComplaint.response && (
            <div className="cc-staff-response">
              <span className="cc-detail-label">Staff Response</span>
              <p>{selectedComplaint.response}</p>
            </div>
          )}

          {selectedComplaint.fakeReason && (
            <div className="cc-staff-response cc-fake-reason">
              <span className="cc-detail-label">Reason</span>
              <p>{selectedComplaint.fakeReason}</p>
            </div>
          )}

          {selectedComplaint.image && (
            <div className="cc-detail-image">
              <span className="cc-detail-label">Photo Evidence</span>
              <img src={fileUrl(selectedComplaint.image)} alt="Complaint" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CitizenComplaints;