import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { API } from "../services/api";
import "./AuthLogin.css";

function Register() {
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    address: "",
    wardNumber: "",
    password: "",
    confirmPassword: "",
    verificationIdType: "Aadhar",
  });

  const [verificationIdImage, setVerificationIdImage] = useState(null);
  const [fileName, setFileName] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    setVerificationIdImage(file);
    setFileName(file ? file.name : "");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match.");
    }

    setLoading(true);
    const data = new FormData();
    data.append("name", formData.name);
    data.append("email", formData.email);
    data.append("phone", formData.phone);
    data.append("address", formData.address);
    data.append("wardNumber", formData.wardNumber);
    data.append("password", formData.password);
    data.append("verificationIdType", formData.verificationIdType);
    data.append("verificationIdImage", verificationIdImage);

    try {
      await API.post("/auth/signup", data, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      setSuccess("Signup successful! Awaiting admin approval.");
      setTimeout(() => navigate("/login"), 2000);
    } catch (error) {
      setError(error.response?.data?.message || "Signup failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        {/* Logo */}
        <div className="auth-logo">
          <div className="auth-logo-icon">PC</div>
          <div>
            <div className="auth-logo-title">Puthucode</div>
            <div className="auth-logo-sub">Complaint Portal</div>
          </div>
        </div>

        <h2 className="auth-heading">Citizen Registration</h2>
        <p className="auth-sub">Create an account to file and track complaints</p>

        {error && <div className="auth-error">{error}</div>}
        {success && <div className="auth-success">{success}</div>}

        <form onSubmit={handleSubmit} className="auth-form">

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your full name"
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Phone Number</label>
              <input
                type="text"
                name="phone"
                placeholder="Enter your phone number"
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Ward</label>
              <select
                name="wardNumber"
                value={formData.wardNumber}
                onChange={handleChange}
                required
                className="form-input form-select"
              >
                <option value="">Select Ward</option>
                <option value="THIRUVADI">Ward 1 - THIRUVADI</option>
                <option value="KANAKKANNUR">Ward 2 - KANAKKANNUR</option>
                <option value="MANAPPADAM">Ward 3 - MANAPPADAM</option>
                <option value="ALINCHUVADU">Ward 4 - ALINCHUVADU</option>
                <option value="CHANDHAPURA">Ward 5 - CHANDHAPURA</option>
                <option value="THERUVU">Ward 6 - THERUVU</option>
                <option value="THACHANADI">Ward 7 - THACHANADI</option>
                <option value="ANJUMURI">Ward 8 - ANJUMURI</option>
                <option value="GRAMAM">Ward 9 - GRAMAM</option>
                <option value="APPAKKAD">Ward 10 - APPAKKAD</option>
                <option value="KEEZHA">Ward 11 - KEEZHA</option>
                <option value="VALAMKODE">Ward 12 - VALAMKODE</option>
                <option value="KOTTARASSERY">Ward 13 - KOTTARASSERY</option>
                <option value="THEKKEPOTTA">Ward 14 - THEKKEPOTTA</option>
                <option value="PATTOLA">Ward 15 - PATTOLA</option>
                <option value="AYYAPPANKUNNU">Ward 16 - AYYAPPANKUNNU</option>
                <option value="Ward 17 - KARAPOTTA">Ward 17 - KARAPOTTA</option>
                <option value="Ward 18 - MAATTUVAZHI">Ward 18 - MAATTUVAZHI</option>
                <option value="Ward 19 - POORATHARA">Ward 19 - POORATHARA</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Address</label>
            <input
              type="text"
              name="address"
              placeholder="Enter your address"
              onChange={handleChange}
              required
              className="form-input"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input
                type="password"
                name="password"
                placeholder="Create a password"
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>

            <div className="form-group">
              <label className="form-label">Confirm Password</label>
              <input
                type="password"
                name="confirmPassword"
                placeholder="Repeat your password"
                onChange={handleChange}
                required
                className="form-input"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">ID Type</label>
              <select
                name="verificationIdType"
                value={formData.verificationIdType}
                onChange={handleChange}
                required
                className="form-input form-select"
              >
                <option value="Aadhar">Aadhar</option>
                <option value="Passport">Passport</option>
                <option value="VoterID">Voter ID</option>
                <option value="PAN">PAN</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Upload ID Document</label>
              <label className="file-upload-label">
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  required
                  className="file-input-hidden"
                />
                <span className="file-upload-btn">📎 Choose File</span>
                <span className="file-upload-name">
                  {fileName || "No file chosen"}
                </span>
              </label>
            </div>
          </div>

          <button type="submit" className="auth-btn" disabled={loading}>
            {loading ? <span className="auth-spinner"></span> : "Create Account"}
          </button>
        </form>

        <p className="auth-footer-text">
          Already have an account?{" "}
          <Link to="/citizen-login" className="auth-link">Sign In</Link>
        </p>

        <p className="auth-back">
          <Link to="/login" className="auth-link-muted">← Back to login options</Link>
        </p>
      </div>
    </div>
  );
}

export default Register;