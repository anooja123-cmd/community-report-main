import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API, authHeader, fileUrl, getStaffToken } from "../services/api";
import "./StaffComplaintDetails.css";

function StaffComplaintDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [fakeReason, setFakeReason] = useState("");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState({ show: false, type: "", msg: "" });

  const showToast = (type, msg) => {
    setToast({ show: true, type, msg });
    setTimeout(() => setToast({ show: false, type: "", msg: "" }), 3500);
  };

  useEffect(() => {
    const token = getStaffToken();
    if (!token) { navigate("/staff-login"); return; }

    const fetchComplaint = async () => {
      try {
        const res = await API.get(`/complaints/${id}`, authHeader(token));
        setComplaint(res.data);
        if (res.data.status === "Pending") {
          const updated = await API.put(`/complaints/${id}/status`,
            { status: "In Progress" }, authHeader(token));
          setComplaint(updated.data);
        }
      } catch {
        setComplaint(null);
      } finally {
        setLoading(false);
      }
    };
    fetchComplaint();
  }, [id, navigate]);

  const markResolved = () => {
    const token = getStaffToken();
    if (!token || !complaint) return;
    API.put(`/complaints/${id}/status`, { status: "Resolved" }, authHeader(token))
      .then(() => {
        showToast("success", "Complaint marked as resolved.");
        setTimeout(() => navigate("/staff-dashboard"), 1500);
      })
      .catch(() => showToast("error", "Failed to update status."));
  };

  const reportAsFake = () => {
    const token = getStaffToken();
    if (!token || !complaint) return;
    API.put(`/complaints/${id}/report-fake`, { reason: fakeReason }, authHeader(token))
      .then((res) => {
        setComplaint(res.data);
        showToast("success", "Complaint reported as fake.");
        setTimeout(() => navigate("/staff-dashboard"), 1500);
      })
      .catch(() => showToast("error", "Failed to report as fake."));
  };

  if (loading) return (
    <div className="scd-loading-page">
      <span className="scd-spinner" /> Loading complaint...
    </div>
  );

  if (!complaint) return (
    <div className="scd-loading-page">Complaint not found.</div>
  );

  const citizenName    = complaint.citizenId?.name    || "";
  const citizenEmail   = complaint.citizenId?.email   || "";
  const citizenAddress = complaint.citizenId?.address || "Not provided";

  const STATUS_STYLE = {
    "Pending":          { bg: "#fef3c7", color: "#92400e" },
    "In Progress":      { bg: "#dbeafe", color: "#1e40af" },
    "Resolved":         { bg: "#d1fae5", color: "#065f46" },
    "Reported as Fake": { bg: "#fee2e2", color: "#991b1b" },
  };
  const s = STATUS_STYLE[complaint.status] || { bg: "#f1f5f9", color: "#6b7280" };

  return (
    <div className="scd-page">
      <style>{`@media print { .no-print { display: none !important; } }`}</style>

      {/* Toast */}
      {toast.show && (
        <div className={`scd-toast scd-toast-${toast.type}`}>
          <span className="scd-toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="scd-page-header no-print">
        <div>
          <h1 className="scd-page-title">Complaint Details</h1>
          <p className="scd-page-sub">Review and take action on this complaint</p>
        </div>
        <div className="scd-header-actions">
          <button className="scd-back-btn" onClick={() => navigate("/staff-dashboard")} type="button">
            ← Back
          </button>
          <button className="scd-print-btn" onClick={() => window.print()} type="button">
            🖨 Print
          </button>
        </div>
      </div>

      <div className="scd-layout">
        {/* Left: complaint info */}
        <div className="scd-main-col">

          {/* Citizen info */}
          <div className="scd-card">
            <div className="scd-card-title">👤 Citizen Details</div>
            <div className="scd-info-grid">
              {citizenName  && <div className="scd-info-item"><span className="scd-info-label">Name</span><span className="scd-info-value">{citizenName}</span></div>}
              {citizenEmail && <div className="scd-info-item"><span className="scd-info-label">Email</span><span className="scd-info-value">{citizenEmail}</span></div>}
              <div className="scd-info-item scd-info-full">
                <span className="scd-info-label">Registered Address</span>
                <span className="scd-info-value">{citizenAddress}</span>
              </div>
            </div>
          </div>

          {/* Complaint info */}
          <div className="scd-card">
            <div className="scd-card-title-row">
              <div className="scd-card-title">📋 Complaint Information</div>
              <span className="scd-badge" style={{ background: s.bg, color: s.color }}>{complaint.status}</span>
            </div>
            <div className="scd-info-grid">
              <div className="scd-info-item scd-info-full">
                <span className="scd-info-label">Title</span>
                <span className="scd-info-value scd-info-strong">{complaint.title}</span>
              </div>
              <div className="scd-info-item">
                <span className="scd-info-label">Department</span>
                <span className="scd-info-value">{complaint.department}</span>
              </div>
              <div className="scd-info-item">
                <span className="scd-info-label">Date Submitted</span>
                <span className="scd-info-value">{new Date(complaint.createdAt).toLocaleDateString()}</span>
              </div>
              {complaint.panchayath && (
                <div className="scd-info-item">
                  <span className="scd-info-label">Panchayath</span>
                  <span className="scd-info-value">{complaint.panchayath}</span>
                </div>
              )}
              <div className="scd-info-item">
                <span className="scd-info-label">Ward Number</span>
                <span className="scd-info-value">{complaint.wardNumber}</span>
              </div>
              <div className="scd-info-item">
                <span className="scd-info-label">Street / Area</span>
                <span className="scd-info-value">{complaint.streetArea}</span>
              </div>
              <div className="scd-info-item scd-info-full">
                <span className="scd-info-label">Landmark</span>
                <span className="scd-info-value">{complaint.landmark}</span>
              </div>
              <div className="scd-info-item scd-info-full">
                <span className="scd-info-label">Description</span>
                <span className="scd-info-value">{complaint.description}</span>
              </div>
            </div>

            {complaint.fakeReason && (
              <div className="scd-fake-notice">
                <b>Fake Report Reason:</b> {complaint.fakeReason}
              </div>
            )}

            {complaint.image && (
              <div className="scd-image-wrap">
                <span className="scd-info-label">Photo Evidence</span>
                <img src={fileUrl(complaint.image)} alt="Complaint" />
              </div>
            )}
          </div>
        </div>

        {/* Right: actions */}
        <div className="scd-action-col no-print">
          <div className="scd-card scd-action-card">
            <div className="scd-card-title">⚡ Actions</div>

            <button
              className="scd-resolve-btn"
              onClick={markResolved}
              disabled={complaint.status === "Resolved"}
              type="button"
            >
              ✓ Mark as Resolved
            </button>

            <div className="scd-divider" />

            <div className="scd-fake-section">
              <label className="scd-fake-label">Report as Fake</label>
              <textarea
                className="scd-fake-textarea"
                placeholder="Reason for reporting as fake (optional)"
                rows="4"
                value={fakeReason}
                onChange={(e) => setFakeReason(e.target.value)}
              />
              <button className="scd-fake-btn" onClick={reportAsFake} type="button">
                ✕ Report as Fake
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default StaffComplaintDetails;