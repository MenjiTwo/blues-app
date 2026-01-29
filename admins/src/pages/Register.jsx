import { useState } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, User, ArrowRight, Building2, Shield } from "lucide-react";

export default function Register() {
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [agencyName, setAgencyName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("agency");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const profileData = { firstName, lastName };
      if (role === "agency") {
        profileData.agencyName = agencyName;
      }

      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await axios.post(`${API_URL}/auth/register`, {
        email,
        password,
        role,
        profile: profileData,
      });

      if (res.data.success) {
        alert("Account created successfully! Please login.");
        navigate("/login");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        background: "var(--background)",
        padding: "1rem",
        transition: "background-color 0.2s ease",
      }}
    >
      <div
        style={{
          width: "100%",
          maxWidth: 400,
          background: "var(--surface)",
          borderRadius: 4,
          boxShadow: "0 2px 12px rgba(0, 0, 0, 0.08)",
          border: "1px solid var(--border)",
          padding: "1.5rem",
          animation: "fadeIn 0.3s ease",
          transition: "background-color 0.2s ease",
        }}
      >
        {/* Logo */}
        <div style={{ textAlign: "center", marginBottom: "1.25rem" }}>
          <img
            src="/logo.png"
            alt="Logo"
            style={{
              display: "block",
              margin: "0 auto 1rem auto",
              width: 80,
              height: 80,
              borderRadius: 4,
            }}
          />
          <h1
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              marginBottom: "0.25rem",
            }}
          >
            Create account
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.8125rem" }}>
            Register as an Agency or TESDA admin
          </p>
        </div>

        {/* Error */}
        {error && (
          <div
            style={{
              background: "rgba(239, 68, 68, 0.1)",
              color: "var(--error)",
              padding: "0.625rem 0.75rem",
              borderRadius: 4,
              marginBottom: "1rem",
              fontSize: "0.75rem",
              border: "1px solid rgba(239, 68, 68, 0.2)",
            }}
          >
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit}>
          {role === "agency" && (
            <div style={{ marginBottom: "0.875rem" }}>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  marginBottom: "0.375rem",
                  color: "var(--text-primary)",
                }}
              >
                Agency Name
              </label>
              <div style={{ position: "relative" }}>
                <Building2
                  size={14}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                  }}
                />
                <input
                  type="text"
                  placeholder="Enter agency name"
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem 0.5rem 2rem",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    fontSize: "0.8125rem",
                    background: "var(--surface)",
                    color: "var(--text-primary)",
                  }}
                  value={agencyName}
                  onChange={(e) => setAgencyName(e.target.value)}
                  required={role === "agency"}
                />
              </div>
            </div>
          )}

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "1fr 1fr",
              gap: "0.75rem",
              marginBottom: "0.875rem",
            }}
          >
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  marginBottom: "0.375rem",
                  color: "var(--text-primary)",
                }}
              >
                First Name
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={14}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                  }}
                />
                <input
                  type="text"
                  placeholder="John"
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem 0.5rem 2rem",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    fontSize: "0.8125rem",
                    background: "var(--surface)",
                    color: "var(--text-primary)",
                  }}
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                />
              </div>
            </div>
            <div>
              <label
                style={{
                  display: "block",
                  fontSize: "0.75rem",
                  fontWeight: 500,
                  marginBottom: "0.375rem",
                  color: "var(--text-primary)",
                }}
              >
                Last Name
              </label>
              <div style={{ position: "relative" }}>
                <User
                  size={14}
                  style={{
                    position: "absolute",
                    left: 10,
                    top: "50%",
                    transform: "translateY(-50%)",
                    color: "var(--text-muted)",
                  }}
                />
                <input
                  type="text"
                  placeholder="Doe"
                  style={{
                    width: "100%",
                    padding: "0.5rem 0.75rem 0.5rem 2rem",
                    border: "1px solid var(--border)",
                    borderRadius: 4,
                    fontSize: "0.8125rem",
                    background: "var(--surface)",
                    color: "var(--text-primary)",
                  }}
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div style={{ marginBottom: "0.875rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 500,
                marginBottom: "0.375rem",
                color: "var(--text-primary)",
              }}
            >
              Email
            </label>
            <div style={{ position: "relative" }}>
              <Mail
                size={14}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                type="email"
                placeholder="Enter your email"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem 0.5rem 2rem",
                  border: "1px solid var(--border)",
                  borderRadius: 4,
                  fontSize: "0.8125rem",
                  background: "var(--surface)",
                  color: "var(--text-primary)",
                }}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: "0.875rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 500,
                marginBottom: "0.375rem",
                color: "var(--text-primary)",
              }}
            >
              Password
            </label>
            <div style={{ position: "relative" }}>
              <Lock
                size={14}
                style={{
                  position: "absolute",
                  left: 10,
                  top: "50%",
                  transform: "translateY(-50%)",
                  color: "var(--text-muted)",
                }}
              />
              <input
                type="password"
                placeholder="Create a password"
                style={{
                  width: "100%",
                  padding: "0.5rem 0.75rem 0.5rem 2rem",
                  border: "1px solid var(--border)",
                  borderRadius: 4,
                  fontSize: "0.8125rem",
                  background: "var(--surface)",
                  color: "var(--text-primary)",
                }}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
          </div>

          <div style={{ marginBottom: "1rem" }}>
            <label
              style={{
                display: "block",
                fontSize: "0.75rem",
                fontWeight: 500,
                marginBottom: "0.5rem",
                color: "var(--text-primary)",
              }}
            >
              Account Type
            </label>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.5rem",
              }}
            >
              <button
                type="button"
                onClick={() => setRole("agency")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.375rem",
                  padding: "0.625rem",
                  border: `1px solid ${role === "agency" ? "var(--primary)" : "var(--border)"}`,
                  borderRadius: 4,
                  background:
                    role === "agency"
                      ? "rgba(37, 99, 235, 0.08)"
                      : "var(--surface)",
                  color:
                    role === "agency"
                      ? "var(--primary)"
                      : "var(--text-secondary)",
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <Building2 size={16} />
                Agency
              </button>
              <button
                type="button"
                onClick={() => setRole("tesda")}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: "0.375rem",
                  padding: "0.625rem",
                  border: `1px solid ${role === "tesda" ? "var(--primary)" : "var(--border)"}`,
                  borderRadius: 4,
                  background:
                    role === "tesda"
                      ? "rgba(37, 99, 235, 0.08)"
                      : "var(--surface)",
                  color:
                    role === "tesda"
                      ? "var(--primary)"
                      : "var(--text-secondary)",
                  fontWeight: 500,
                  fontSize: "0.8125rem",
                  cursor: "pointer",
                  transition: "all 0.2s ease",
                }}
              >
                <Shield size={16} />
                TESDA
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: "100%",
              padding: "0.625rem",
              background:
                "linear-gradient(135deg, var(--primary), var(--primary-dark))",
              color: "white",
              border: "none",
              borderRadius: 4,
              fontSize: "0.8125rem",
              fontWeight: 500,
              cursor: loading ? "not-allowed" : "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              gap: "0.375rem",
              opacity: loading ? 0.7 : 1,
              transition: "all 0.2s ease",
            }}
          >
            {loading ? (
              <div
                className="spinner"
                style={{ width: 16, height: 16, borderWidth: 2 }}
              />
            ) : (
              <>
                Create Account
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ marginTop: "1rem", textAlign: "center" }}>
          <Link
            to="/login"
            style={{
              color: "var(--primary)",
              fontSize: "0.8125rem",
              fontWeight: 500,
            }}
          >
            Already have an account? Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}
