import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role === "agency") {
        navigate("/dashboard");
      } else if (user.role === "tesda") {
        navigate("/dashboard");
      } else {
        setError("Workers should use the mobile app.");
      }
    } catch (err) {
      setError(err);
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
          maxWidth: 360,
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
            Welcome back
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.8125rem" }}>
            Sign in to your admin account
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

          <div style={{ marginBottom: "1rem" }}>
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
                placeholder="Enter your password"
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
                Sign In
                <ArrowRight size={14} />
              </>
            )}
          </button>
        </form>

        {/* Footer */}
        <div style={{ marginTop: "1rem", textAlign: "center" }}>
          <Link
            to="/register"
            style={{
              color: "var(--primary)",
              fontSize: "0.8125rem",
              fontWeight: 500,
            }}
          >
            Create an account
          </Link>
          <p
            style={{
              marginTop: "0.5rem",
              fontSize: "0.6875rem",
              color: "var(--text-muted)",
            }}
          >
            Only Agency and TESDA accounts can login here.
          </p>
        </div>
      </div>
    </div>
  );
}
