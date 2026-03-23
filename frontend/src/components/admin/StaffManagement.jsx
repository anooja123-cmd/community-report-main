import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getAdminToken } from "../../services/api";
import "./StaffManagement.css";

const TABS = [
  { key: "pending",  label: "Pending",  path: "/admin/pending-authorities" },
  { key: "approved", label: "Approved", path: "/admin/approved-authorities" },
  { key: "rejected", label: "Rejected", path: "/admin/rejected-authorities" },
];

function StaffManagement() {
  const navigate = useNavigate();
  const [tab, setTab] = useState("pending");
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchStaff = async () => {
      const token = getAdminToken();
      if (!token) { navigate("/admin-login"); return; }
      setLoading(true);
      try {
        const tabObj = TABS.find((t) => t.key === tab);
        const res = await API.get(tabObj.path, authHeader(token));
        setStaff(res.data);
      } catch {
        setStaff([]);
      } finally {
        setLoading(false);
      }
    };
    fetchStaff();
  }, [tab, navigate]);

  return (
    <div className="sm-page">
      <div className="sm-page-header">
        <div>
          <h1 className="sm-page-title">Staff Management</h1>
          <p className="sm-page-sub">Review and manage staff authority registrations</p>
        </div>
        <button className="sm-back-btn" onClick={() => navigate("/admin/dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      <div className="sm-tabs">
        {TABS.map((t) => (
          <button key={t.key}
            className={`sm-tab ${tab === t.key ? "sm-tab-active" : ""}`}
            onClick={() => setTab(t.key)} type="button">
            {t.label}
          </button>
        ))}
      </div>

      <div className="sm-card">
        {loading ? (
          <div className="sm-loading"><span className="sm-spinner" /> Loading staff...</div>
        ) : staff.length === 0 ? (
          <div className="sm-empty">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
              fill="none" stroke="#d1d5db" strokeWidth="1.5">
              <path d="M17 21v-2a4 4 0 00-4-4H5a4 4 0 00-4 4v2"/>
              <circle cx="9" cy="7" r="4"/>
              <path d="M23 21v-2a4 4 0 00-3-3.87"/>
              <path d="M16 3.13a4 4 0 010 7.75"/>
            </svg>
            <p>No {tab} staff found.</p>
          </div>
        ) : (
          <div className="sm-table-wrap">
            <table className="sm-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Department</th>
                  <th>Employee ID</th>
                  <th>Certificate</th>
                </tr>
              </thead>
              <tbody>
                {staff.map((user, i) => (
                  <tr key={user._id}>
                    <td className="sm-num">{i + 1}</td>
                    <td>
                      <div className="sm-staff-name">
                        <div className="sm-staff-avatar">
                          {user.name?.charAt(0).toUpperCase() || "S"}
                        </div>
                        {user.name}
                      </div>
                    </td>
                    <td className="sm-muted">{user.email}</td>
                    <td>
                      <span className="sm-dept-tag">{user.department}</span>
                    </td>
                    <td className="sm-mono">{user.employeeId}</td>
                    <td>
                      <a className="sm-view-btn" href={`/verify-staff/${user._id}`}>
                        View ID
                      </a>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default StaffManagement;