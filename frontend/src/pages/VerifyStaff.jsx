import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { API, authHeader, fileUrl, getAdminToken } from "../services/api";
import "./VerifyStaff.css";

function VerifyStaff() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [staff, setStaff] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState("");
  const [toast, setToast] = useState({ show: false, type: "", msg: "" });

  const showToast = (type, msg) => {
    setToast({ show: true, type, msg });
    setTimeout(() => setToast({ show: false, type: "", msg: "" }), 3500);
  };

  useEffect(() => {
    const token = getAdminToken();
    if (!token) { navigate("/admin-login"); return; }
    API.get(`/admin/authority/${id}`, authHeader(token))
      .then((res) => setStaff(res.data))
      .catch(() => setError("Staff not found."))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const approve = async () => {
    const token = getAdminToken();
    if (!token) return navigate("/admin-login");
    setActionLoading("approve");
    try {
      await API.put(`/admin/approve-authority/${id}`, {}, authHeader(token));
      setStaff((s) => ({ ...s, status: "approved" }));
      showToast("success", "Staff approved successfully.");
    } catch {
      showToast("error", "Failed to approve staff.");
    } finally {
      setActionLoading("");
    }
  };

  const reject = async () => {
    const token = getAdminToken();
    if (!token) return navigate("/admin-login");
    setActionLoading("reject");
    try {
      await API.put(`/admin/reject-authority/${id}`, {}, authHeader(token));
      setStaff((s) => ({ ...s, status: "rejected" }));
      showToast("success", "Staff rejected.");
    } catch {
      showToast("error", "Failed to reject staff.");
    } finally {
      setActionLoading("");
    }
  };

  if (loading) return (
    <div className="vs-loading"><span className="vs-spinner" /> Loading staff details...</div>
  );
  if (error) return <div className="vs-loading">{error}</div>;

  const statusStyle = {
    approved: { bg: "#d1fae5", color: "#065f46" },
    pending:  { bg: "#fef3c7", color: "#92400e" },
    rejected: { bg: "#fee2e2", color: "#991b1b" },
  };
  const s = statusStyle[staff.status] || { bg: "#f1f5f9", color: "#6b7280" };
  const avatarLetter = staff.name?.charAt(0).toUpperCase() || "S";

  return (
    <div className="vs-page">
      {/* Toast */}
      {toast.show && (
        <div className={`vs-toast vs-toast-${toast.type}`}>
          <span className="vs-toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="vs-header">
        <div>
          <h1 className="vs-title">Staff Verification</h1>
          <p className="vs-sub">Review staff registration details and department certificate</p>
        </div>
        <button className="vs-back-btn" onClick={() => navigate(-1)} type="button">
          ← Back
        </button>
      </div>

      <div className="vs-layout">
        {/* Left col */}
        <div className="vs-main-col">

          {/* Profile */}
          <div className="vs-card">
            <div className="vs-profile-row">
              <div className="vs-avatar">{avatarLetter}</div>
              <div className="vs-profile-info">
                <div className="vs-name">{staff.name}</div>
                <div className="vs-email">{staff.email}</div>
                <span className="vs-status-badge" style={{ background: s.bg, color: s.color }}>
                  {staff.status}
                </span>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="vs-card">
            <div className="vs-card-title">📋 Staff Registration Details</div>
            <div className="vs-info-grid">
              <div className="vs-info-item">
                <span className="vs-info-label">Full Name</span>
                <span className="vs-info-value">{staff.name}</span>
              </div>
              <div className="vs-info-item">
                <span className="vs-info-label">Email</span>
                <span className="vs-info-value">{staff.email}</span>
              </div>
              <div className="vs-info-item">
                <span className="vs-info-label">Phone</span>
                <span className="vs-info-value">{staff.phone || "—"}</span>
              </div>
              <div className="vs-info-item">
                <span className="vs-info-label">Employee ID</span>
                <span className="vs-info-value vs-mono">{staff.employeeId}</span>
              </div>
              <div className="vs-info-item vs-info-full">
                <span className="vs-info-label">Department</span>
                <span className="vs-dept-tag">{staff.department}</span>
              </div>
              <div className="vs-info-item">
                <span className="vs-info-label">Status</span>
                <span className="vs-status-badge" style={{ background: s.bg, color: s.color }}>
                  {staff.status}
                </span>
              </div>
            </div>
          </div>

          {/* Certificate */}
          {staff.certificate && (
            <div className="vs-card">
              <div className="vs-card-title">📄 Department Certificate</div>
              <div className="vs-cert-wrap">
                <img src={fileUrl(staff.certificate)} alt="Department Certificate" />
                <a
                  href={fileUrl(staff.certificate)}
                  target="_blank"
                  rel="noreferrer"
                  className="vs-open-link"
                >
                  Open Certificate ↗
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="vs-action-col">
          <div className="vs-card vs-action-card">
            <div className="vs-card-title">⚡ Actions</div>

            {staff?.status !== "pending" ? (
              <div className="vs-already-actioned">
                This staff account has already been
                <span style={{ color: s.color, fontWeight: 600 }}> {staff.status}</span>.
              </div>
            ) : (
              <>
                <button
                  className="vs-approve-btn"
                  onClick={approve}
                  disabled={actionLoading === "approve"}
                  type="button"
                >
                  {actionLoading === "approve"
                    ? <><span className="vs-spinner-sm" /> Approving...</>
                    : "✓ Approve Staff"}
                </button>

                <div className="vs-action-divider" />

                <button
                  className="vs-reject-btn"
                  onClick={reject}
                  disabled={actionLoading === "reject"}
                  type="button"
                >
                  {actionLoading === "reject"
                    ? <><span className="vs-spinner-sm" /> Rejecting...</>
                    : "✕ Reject Staff"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyStaff;