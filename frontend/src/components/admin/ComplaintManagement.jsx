import { useState, useEffect } from "react";
import StatusBadge from "./shared/StatusBadge";
import Spinner from "./shared/Spinner";
import API, { adminAuth } from "./shared/authHeaders";
import { fileUrl } from "../../services/api";
import "./shared/common.css";
import "./ComplaintManagement.css";
const SearchIcon = () => (
  <svg width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" viewBox="0 0 24 24">
    <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

function ComplaintManagement() {
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading]       = useState(true);
  const [error, setError]           = useState("");
  const [search, setSearch]         = useState("");
  const [filterStatus, setFilterStatus] = useState("");
  const [viewOpen, setViewOpen] = useState(false);
  const [viewLoading, setViewLoading] = useState(false);
  const [viewError, setViewError] = useState("");
  const [selected, setSelected] = useState(null);

  const fetchComplaints = async () => {
    setLoading(true);
    setError("");
    try {
      const params = {};
      if (search)       params.q      = search;
      if (filterStatus) params.status = filterStatus;

      const res = await API.get("/admin/complaints", { ...adminAuth(), params });
      setComplaints(res.data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to fetch complaints");
    } finally {
      setLoading(false);
    }
  };

  // eslint-disable-next-line
  useEffect(() => { fetchComplaints(); }, [filterStatus]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await API.put(`/admin/complaints/${id}/status`, { status: newStatus }, adminAuth());
      setComplaints((prev) =>
        prev.map((c) => (c._id === id ? { ...c, status: newStatus } : c))
      );
    } catch (err) {
      alert("Update failed: " + (err.response?.data?.message || err.message));
    }
  };

  const openView = async (complaint) => {
    setViewOpen(true);
    setSelected(complaint);
    setViewError("");
    setViewLoading(true);
    try {
      const res = await API.get(`/admin/complaints/${complaint._id}`, adminAuth());
      setSelected(res.data);
    } catch (err) {
      setViewError(err.response?.data?.message || "Failed to load complaint details");
    } finally {
      setViewLoading(false);
    }
  };

  const closeView = () => {
    setViewOpen(false);
    setSelected(null);
    setViewError("");
    setViewLoading(false);
  };

  return (
    <div className="page-content">
      <h2 className="page-title">Complaint Management</h2>

      <div className="filter-bar">
        <div className="search-box">
          <SearchIcon />
          <input
            type="text"
            className="search-input"
            placeholder="Search by title, department, ward..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && fetchComplaints()}
          />
        </div>
        <select className="filter-select" value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="">All Status</option>
          <option value="Pending">Pending</option>
          <option value="In Progress">In Progress</option>
          <option value="Resolved">Resolved</option>
          <option value="Rejected">Rejected</option>
          <option value="Reported as Fake">Reported as Fake</option>
        </select>
        <button className="btn btn-primary" onClick={fetchComplaints}>Search</button>
      </div>

      {error && <p className="error-msg">{error}</p>}

      <div className="table-card">
        <div className="table-wrapper">
          {loading ? <Spinner /> : (
            <table className="data-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Citizen</th>
                  <th>Ward</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Update Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.length === 0 && (
                  <tr><td colSpan="8" className="empty-row">No complaints found.</td></tr>
                )}
                {complaints.map((c) => (
                  <tr key={c._id}>
                    <td>{c.title}</td>
                    <td>{c.citizenId?.name || "N/A"}</td>
                    <td>{c.wardNumber}</td>
                    <td>{c.department}</td>
                    <td><StatusBadge status={c.status} /></td>
                    <td>{new Date(c.createdAt).toLocaleDateString()}</td>
                    <td>
                      <select
                        className="inline-select"
                        value={c.status}
                        onChange={(e) => handleStatusChange(c._id, e.target.value)}
                      >
                        <option>Pending</option>
                        <option>In Progress</option>
                        <option>Resolved</option>
                        <option>Rejected</option>
                      </select>
                    </td>
                    <td>
                      <button className="btn btn-outline" type="button" onClick={() => openView(c)}>
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>

      {/* View complaint modal */}
      {viewOpen && (
        <div className="cm-modal-overlay" onClick={closeView} role="presentation">
          <div className="cm-modal" onClick={(e) => e.stopPropagation()} role="presentation">
            <div className="cm-modal-header">
              <h3 className="cm-modal-title">Complaint Details</h3>
              <button className="cm-modal-close" type="button" onClick={closeView}>
                ✕
              </button>
            </div>

            {viewLoading ? (
              <div className="cm-modal-body">
                <Spinner />
              </div>
            ) : viewError ? (
              <div className="cm-modal-body">
                <p className="error-msg">{viewError}</p>
              </div>
            ) : selected ? (
              <div className="cm-modal-body">
                <div className="cm-detail-grid">
                  <div>
                    <div className="cm-detail-label">Title</div>
                    <div className="cm-detail-value">{selected.title}</div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Status</div>
                    <div className="cm-detail-value"><StatusBadge status={selected.status} /></div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Citizen</div>
                    <div className="cm-detail-value">
                      {selected.citizenId?.name || "N/A"} {selected.citizenId?.email ? `(${selected.citizenId.email})` : ""}
                    </div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Registered Address</div>
                    <div className="cm-detail-value">{selected.citizenId?.address || "—"}</div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Department</div>
                    <div className="cm-detail-value">{selected.department}</div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Ward</div>
                    <div className="cm-detail-value">{selected.wardNumber}</div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Street / Area</div>
                    <div className="cm-detail-value">{selected.streetArea || "—"}</div>
                  </div>
                  <div>
                    <div className="cm-detail-label">Landmark</div>
                    <div className="cm-detail-value">{selected.landmark || "—"}</div>
                  </div>
                  <div className="cm-detail-wide">
                    <div className="cm-detail-label">Description</div>
                    <div className="cm-detail-value">{selected.description || "—"}</div>
                  </div>
                </div>

                {selected.image ? (
                  <div className="cm-image-block">
                    <div className="cm-detail-label">Uploaded Image</div>
                    <img className="cm-image" src={fileUrl(selected.image)} alt="Complaint" />
                  </div>
                ) : null}

                {selected.status === "Reported as Fake" && (
                  <div className="cm-fake-block">
                    <div className="cm-detail-label">Fake Report Reason</div>
                    <div className="cm-detail-value">{selected.fakeReason || "—"}</div>
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

export default ComplaintManagement;
