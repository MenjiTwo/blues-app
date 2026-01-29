import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import Layout from "../../components/Layout";
import {
  Shield,
  Users,
  FileCheck,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function TesdaDashboard() {
  const { token } = useAuth();
  const [stats, setStats] = useState({ workers: 0, pending: 0, verified: 0 });
  const [pendingCerts, setPendingCerts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      // Fetch users (workers)
      const usersRes = await fetch(`${API_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      let users = [];
      if (usersRes.ok) {
        users = await usersRes.json();
      }

      // Count workers with pending/verified certificates
      const workers = users.filter((u) => u.role === "worker");
      let pending = 0,
        verified = 0;
      workers.forEach((w) => {
        const certs = w.profile?.certificates || [];
        pending += certs.filter((c) => !c.verified).length;
        verified += certs.filter((c) => c.verified).length;
      });

      setStats({ workers: workers.length, pending, verified });

      // Get workers with pending certs
      const withPending = workers
        .filter((w) => (w.profile?.certificates || []).some((c) => !c.verified))
        .slice(0, 5);
      setPendingCerts(withPending);
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout>
      <div style={{ padding: "20px 24px" }}>
        <div style={{ marginBottom: "20px" }}>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            TESDA Dashboard
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              marginTop: "4px",
            }}
          >
            Verify worker certificates and manage compliance
          </p>
        </div>

        {/* Stats Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            icon={<Users size={20} />}
            label="Registered Workers"
            value={stats.workers}
            color="#2563eb"
          />
          <StatCard
            icon={<Clock size={20} />}
            label="Pending Verification"
            value={stats.pending}
            color="#f59e0b"
          />
          <StatCard
            icon={<CheckCircle size={20} />}
            label="Verified Certificates"
            value={stats.verified}
            color="#10b981"
          />
        </div>

        {/* Quick Actions */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
          <a
            href="/certificates"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              backgroundColor: "var(--primary)",
              color: "white",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 500,
            }}
          >
            <FileCheck size={16} /> Review Certificates
          </a>
          <a
            href="/users"
            style={{
              display: "flex",
              alignItems: "center",
              gap: "6px",
              padding: "10px 16px",
              backgroundColor: "var(--bg-secondary)",
              color: "var(--text-primary)",
              borderRadius: "6px",
              textDecoration: "none",
              fontSize: "0.875rem",
              fontWeight: 500,
              border: "1px solid var(--border-color)",
            }}
          >
            <Users size={16} /> View All Workers
          </a>
        </div>

        {/* Pending Verifications */}
        <div className="card">
          <h2
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              marginBottom: "16px",
            }}
          >
            Workers with Pending Certificates
          </h2>
          {loading ? (
            <PendingCertsSkeleton />
          ) : pendingCerts.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              No pending certificates to verify.
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "10px" }}
            >
              {pendingCerts.map((worker) => (
                <div
                  key={worker._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "16px",
                    backgroundColor: "var(--bg-primary)",
                    borderRadius: "8px",
                    border: "1px solid var(--border-light)",
                    transition: "all 0.2s ease",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--primary-light)";
                    e.currentTarget.style.backgroundColor = "var(--surface)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-light)";
                    e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        fontSize: "0.95rem",
                      }}
                    >
                      {worker.email}
                    </div>
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                        marginTop: "4px",
                      }}
                    >
                      {
                        (worker.profile?.certificates || []).filter(
                          (c) => !c.verified,
                        ).length
                      }{" "}
                      pending certificate(s)
                    </div>
                  </div>
                  <a
                    href="/certificates"
                    style={{
                      padding: "8px 16px",
                      borderRadius: "6px",
                      fontSize: "0.8rem",
                      fontWeight: 600,
                      backgroundColor: "var(--primary)",
                      color: "white",
                      textDecoration: "none",
                      transition: "background-color 0.2s ease",
                    }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.backgroundColor =
                        "var(--primary-dark)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.backgroundColor = "var(--primary)")
                    }
                  >
                    Review
                  </a>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}

function StatCard({ icon, label, value, color }) {
  return (
    <div className="stat-card">
      <div
        className="icon"
        style={{
          backgroundColor: `${color}10`,
          color: color,
        }}
      >
        {icon}
      </div>
      <div>
        <div className="value">{value}</div>
        <div className="label">{label}</div>
      </div>
    </div>
  );
}

// Skeleton loader for Pending Certificates
function PendingCertsSkeleton() {
  const shimmerStyle = {
    background: `linear-gradient(90deg, var(--surface) 0%, var(--border) 50%, var(--surface) 100%)`,
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite ease-in-out",
    borderRadius: "6px",
  };

  return (
    <>
      <style>
        {`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
        `}
      </style>
      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {[...Array(4)].map((_, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              padding: "16px",
              backgroundColor: "var(--bg-primary)",
              borderRadius: "8px",
              border: "1px solid var(--border-light)",
            }}
          >
            <div style={{ flex: 1 }}>
              <div
                style={{
                  ...shimmerStyle,
                  height: "16px",
                  width: "70%",
                  marginBottom: "6px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
              <div
                style={{
                  ...shimmerStyle,
                  height: "12px",
                  width: "40%",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            </div>
            <div
              style={{
                ...shimmerStyle,
                height: "32px",
                width: "70px",
                borderRadius: "6px",
                animationDelay: `${i * 0.1}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
