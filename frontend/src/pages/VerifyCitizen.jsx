import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { API, authHeader, fileUrl, getAdminToken } from "../services/api";
import "./VerifyCitizen.css";

function VerifyCitizen() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [user, setUser] = useState(null);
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
    API.get(`/admin/citizen/${id}`, authHeader(token))
      .then((res) => setUser(res.data))
      .catch(() => setError("Citizen not found."))
      .finally(() => setLoading(false));
  }, [id, navigate]);

  const approve = async () => {
    const token = getAdminToken();
    if (!token) return navigate("/admin-login");
    setActionLoading("approve");
    try {
      await API.put(`/admin/approve-citizen/${id}`, {}, authHeader(token));
      setUser((u) => ({ ...u, status: "approved" }));
      showToast("success", "Citizen approved successfully.");
    } catch {
      showToast("error", "Failed to approve citizen.");
    } finally {
      setActionLoading("");
    }
  };

  const reject = async () => {
    const token = getAdminToken();
    if (!token) return navigate("/admin-login");
    setActionLoading("reject");
    try {
      await API.put(`/admin/reject-citizen/${id}`, {}, authHeader(token));
      setUser((u) => ({ ...u, status: "rejected" }));
      showToast("success", "Citizen rejected.");
    } catch {
      showToast("error", "Failed to reject citizen.");
    } finally {
      setActionLoading("");
    }
  };

  if (loading) return (
    <div className="vc-loading"><span className="vc-spinner" /> Loading citizen details...</div>
  );
  if (error) return (
    <div className="vc-loading">{error}</div>
  );

  const statusStyle = {
    approved: { bg: "#d1fae5", color: "#065f46" },
    pending:  { bg: "#fef3c7", color: "#92400e" },
    rejected: { bg: "#fee2e2", color: "#991b1b" },
  };
  const s = statusStyle[user.status] || { bg: "#f1f5f9", color: "#6b7280" };
  const avatarLetter = user.name?.charAt(0).toUpperCase() || "C";

  return (
    <div className="vc-page">
      {/* Toast */}
      {toast.show && (
        <div className={`vc-toast vc-toast-${toast.type}`}>
          <span className="vc-toast-icon">{toast.type === "success" ? "✓" : "✕"}</span>
          <span>{toast.msg}</span>
        </div>
      )}

      {/* Header */}
      <div className="vc-header">
        <div>
          <h1 className="vc-title">Citizen Verification</h1>
          <p className="vc-sub">Review citizen registration details and ID document</p>
        </div>
        <button className="vc-back-btn" onClick={() => navigate(-1)} type="button">
          ← Back
        </button>
      </div>

      <div className="vc-layout">
        {/* Left: citizen info */}
        <div className="vc-main-col">

          {/* Profile card */}
          <div className="vc-card">
            <div className="vc-profile-row">
              <div className="vc-avatar">{avatarLetter}</div>
              <div className="vc-profile-info">
                <div className="vc-name">{user.name}</div>
                <div className="vc-email">{user.email}</div>
                <span className="vc-status-badge" style={{ background: s.bg, color: s.color }}>
                  {user.status}
                </span>
              </div>
            </div>
          </div>

          {/* Details card */}
          <div className="vc-card">
            <div className="vc-card-title">📋 Registration Details</div>
            <div className="vc-info-grid">
              <div className="vc-info-item">
                <span className="vc-info-label">Full Name</span>
                <span className="vc-info-value">{user.name}</span>
              </div>
              <div className="vc-info-item">
                <span className="vc-info-label">Email</span>
                <span className="vc-info-value">{user.email}</span>
              </div>
              {user.phone && (
                <div className="vc-info-item">
                  <span className="vc-info-label">Phone</span>
                  <span className="vc-info-value">{user.phone}</span>
                </div>
              )}
              {user.wardNumber && (
                <div className="vc-info-item">
                  <span className="vc-info-label">Ward</span>
                  <span className="vc-info-value">{user.wardNumber}</span>
                </div>
              )}
              {user.address && (
                <div className="vc-info-item vc-info-full">
                  <span className="vc-info-label">Address</span>
                  <span className="vc-info-value">{user.address}</span>
                </div>
              )}
              <div className="vc-info-item">
                <span className="vc-info-label">ID Type</span>
                <span className="vc-info-value">{user.verificationIdType}</span>
              </div>
              <div className="vc-info-item">
                <span className="vc-info-label">Status</span>
                <span className="vc-status-badge" style={{ background: s.bg, color: s.color }}>
                  {user.status}
                </span>
              </div>
            </div>
          </div>

          {/* ID image */}
          {user.verificationIdImage && (
            <div className="vc-card">
              <div className="vc-card-title">🪪 Uploaded ID Document</div>
              <div className="vc-id-image-wrap">
                <img src={fileUrl(user.verificationIdImage)} alt="Citizen ID" />
                <a
                  href={fileUrl(user.verificationIdImage)}
                  target="_blank"
                  rel="noreferrer"
                  className="vc-open-link"
                >
                  Open in new tab ↗
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Right: actions */}
        <div className="vc-action-col">
          <div className="vc-card vc-action-card">
            <div className="vc-card-title">⚡ Actions</div>

            {user.status !== "pending" ? (
              <div className="vc-already-actioned">
                This citizen has already been
                <span style={{ color: s.color, fontWeight: 600 }}> {user.status}</span>.
              </div>
            ) : (
              <>
                <button
                  className="vc-approve-btn"
                  onClick={approve}
                  disabled={actionLoading === "approve"}
                  type="button"
                >
                  {actionLoading === "approve"
                    ? <><span className="vc-spinner-sm" /> Approving...</>
                    : "✓ Approve Citizen"}
                </button>

                <div className="vc-action-divider" />

                <button
                  className="vc-reject-btn"
                  onClick={reject}
                  disabled={actionLoading === "reject"}
                  type="button"
                >
                  {actionLoading === "reject"
                    ? <><span className="vc-spinner-sm" /> Rejecting...</>
                    : "✕ Reject Citizen"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default VerifyCitizen;