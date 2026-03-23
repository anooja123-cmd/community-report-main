import { useNavigate } from "react-router-dom";
import "./LoginSelect.css";

function Login() {
  const navigate = useNavigate();

  return (
    <div className="login-select-page">
      <div className="login-select-card">
        {/* Logo */}
        <div className="login-logo">
          <div className="login-logo-icon">PC</div>
          <div>
            <div className="login-logo-title">Puthucode</div>
            <div className="login-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <h2 className="login-select-heading">Welcome Back</h2>
        <p className="login-select-sub">Choose how you'd like to sign in</p>

        <div className="login-role-buttons">
          <button
            className="login-role-btn citizen"
            onClick={() => navigate("/citizen-login")}
          >
            <span className="role-icon">👤</span>
            <span className="role-label">Citizen Login</span>
            <span className="role-desc">File & track complaints</span>
          </button>

          <button
            className="login-role-btn staff"
            onClick={() => navigate("/staff-login")}
          >
            <span className="role-icon">🛡️</span>
            <span className="role-label">Staff Login</span>
            <span className="role-desc">Manage & resolve complaints</span>
          </button>
        </div>

        <p className="login-select-footer">
          Puthucode Gram Panchayat · Public Grievance System
        </p>
      </div>
    </div>
  );
}

export default Login;