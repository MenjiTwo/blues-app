import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import {
  FileCheck,
  CheckCircle,
  XCircle,
  Clock,
  Eye,
  X,
  Shield,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Certificates() {
  const { user, token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("pending");
  const [selectedCert, setSelectedCert] = useState(null);

  const isTesda = user?.role === "tesda";

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUsers(
        Array.isArray(data) ? data.filter((u) => u.role === "worker") : [],
      );
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleVerify = async (userId, certId, verified, rejected = false) => {
    try {
      const res = await fetch(
        `${API_URL}/auth/certificate/${userId}/${certId}/verify`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ verified, rejected }),
        },
      );

      if (res.ok) {
        // Update local state
        setUsers((prevUsers) =>
          prevUsers.map((u) => {
            if (u._id === userId) {
              return {
                ...u,
                profile: {
                  ...u.profile,
                  certificates: u.profile.certificates.map((c) =>
                    c._id === certId
                      ? { ...c, verified, rejected: rejected ? true : false }
                      : c,
                  ),
                },
              };
            }
            return u;
          }),
        );
        setSelectedCert(null); // Close modal
      } else {
        console.error("Failed to verify certificate");
      }
    } catch (error) {
      console.error("Error verifying certificate:", error);
    }
  };

  // Flatten certificates with user info
  const allCerts = users.flatMap((u) =>
    (u.profile?.certificates || []).map((cert) => ({
      ...cert,
      userId: u._id,
      userEmail: u.email,
      education: u.profile?.education,
      skills: u.profile?.skills,
    })),
  );

  const filteredCerts = allCerts.filter((cert) => {
    if (filter === "pending") return !cert.verified;
    if (filter === "verified") return cert.verified === true;
    if (filter === "rejected") return cert.verified === false && cert.rejected;
    return true;
  });

  const stats = {
    total: allCerts.length,
    pending: allCerts.filter((c) => !c.verified && !c.rejected).length,
    verified: allCerts.filter((c) => c.verified === true).length,
    rejected: allCerts.filter((c) => c.rejected === true).length,
  };

  if (!isTesda) {
    return (
      <Layout>
        <div style={{ padding: "40px", textAlign: "center" }}>
          <Shield
            size={48}
            style={{ color: "var(--text-secondary)", marginBottom: "16px" }}
          />
          <h2 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>
            Access Restricted
          </h2>
          <p style={{ color: "var(--text-secondary)" }}>
            Only TESDA can access certificate verification.
          </p>
        </div>
      </Layout>
    );
  }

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
            Certificate Verification
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              marginTop: "4px",
            }}
          >
            Review and verify worker certificates
          </p>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "12px",
            marginBottom: "20px",
          }}
        >
          <StatCard
            icon={<FileCheck size={18} />}
            label="Total"
            value={stats.total}
            color="#2563eb"
          />
          <StatCard
            icon={<Clock size={18} />}
            label="Pending"
            value={stats.pending}
            color="#f59e0b"
          />
          <StatCard
            icon={<CheckCircle size={18} />}
            label="Verified"
            value={stats.verified}
            color="#10b981"
          />
          <StatCard
            icon={<XCircle size={18} />}
            label="Rejected"
            value={stats.rejected}
            color="#ef4444"
          />
        </div>

        {/* Filter */}
        <div style={{ display: "flex", gap: "8px", marginBottom: "20px" }}>
          {["pending", "verified", "rejected", "all"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: "8px 14px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                backgroundColor:
                  filter === f ? "var(--primary)" : "var(--bg-secondary)",
                color: filter === f ? "white" : "var(--text-primary)",
                fontSize: "0.8rem",
                cursor: "pointer",
                textTransform: "capitalize",
              }}
            >
              {f}
            </button>
          ))}
        </div>

        {/* Certificates List */}
        {loading ? (
          <CertificatesSkeleton />
        ) : filteredCerts.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
            }}
          >
            <p style={{ color: "var(--text-secondary)" }}>
              No {filter} certificates found.
            </p>
          </div>
        ) : (
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
              gap: "12px",
            }}
          >
            {filteredCerts.map((cert, idx) => (
              <div
                key={idx}
                className="card"
                style={{
                  padding: 0, // Reset padding for card with image which we handle manually
                  overflow: "hidden",
                }}
              >
                {/* Image preview */}
                {cert.image && (
                  <div
                    onClick={() => setSelectedCert(cert)}
                    style={{
                      height: "120px",
                      backgroundColor: "#f0f0f0",
                      cursor: "pointer",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    <img
                      src={
                        cert.image.startsWith("data:")
                          ? cert.image
                          : `data:image/jpeg;base64,${cert.image}`
                      }
                      alt={cert.name}
                      style={{
                        maxWidth: "100%",
                        maxHeight: "100%",
                        objectFit: "contain",
                      }}
                    />
                  </div>
                )}
                <div style={{ padding: "12px" }}>
                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "flex-start",
                      marginBottom: "8px",
                    }}
                  >
                    <div>
                      <div
                        style={{
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          fontSize: "0.9rem",
                        }}
                      >
                        {cert.name}
                      </div>
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        {cert.userEmail}
                      </div>
                    </div>
                    <span
                      style={{
                        padding: "2px 6px",
                        borderRadius: "4px",
                        fontSize: "0.65rem",
                        fontWeight: 500,
                        backgroundColor: cert.verified
                          ? "#dcfce7"
                          : cert.rejected
                            ? "#fee2e2"
                            : "#fef3c7",
                        color: cert.verified
                          ? "#166534"
                          : cert.rejected
                            ? "#991b1b"
                            : "#92400e",
                      }}
                    >
                      {cert.verified
                        ? "Verified"
                        : cert.rejected
                          ? "Rejected"
                          : "Pending"}
                    </span>
                  </div>
                  <div style={{ display: "flex", gap: "6px" }}>
                    <button
                      onClick={() => setSelectedCert(cert)}
                      style={{
                        flex: 1,
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        gap: "4px",
                        padding: "8px",
                        backgroundColor: "var(--bg-primary)",
                        border: "1px solid var(--border-color)",
                        borderRadius: "4px",
                        cursor: "pointer",
                        fontSize: "0.75rem",
                        color: "var(--text-primary)",
                      }}
                    >
                      <Eye size={14} /> View
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Certificate Detail Modal */}
        {selectedCert && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)",
              backdropFilter: "blur(4px)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              zIndex: 1000,
              padding: "20px",
            }}
          >
            <div
              className="card"
              style={{
                width: "100%",
                maxWidth: "600px",
                maxHeight: "90vh",
                overflow: "auto",
                padding: 0,
                boxShadow:
                  "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "16px",
                  borderBottom: "1px solid var(--border-color)",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.1rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    margin: 0,
                  }}
                >
                  Certificate Details
                </h2>
                <button
                  onClick={() => setSelectedCert(null)}
                  style={{
                    background: "none",
                    border: "none",
                    cursor: "pointer",
                    color: "var(--text-secondary)",
                  }}
                >
                  <X size={20} />
                </button>
              </div>
              {selectedCert.image && (
                <div style={{ padding: "16px", backgroundColor: "#f5f5f5" }}>
                  <img
                    src={
                      selectedCert.image.startsWith("data:")
                        ? selectedCert.image
                        : `data:image/jpeg;base64,${selectedCert.image}`
                    }
                    alt={selectedCert.name}
                    style={{ width: "100%", borderRadius: "4px" }}
                  />
                </div>
              )}
              <div style={{ padding: "16px" }}>
                <div style={{ marginBottom: "12px" }}>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Certificate Name
                  </div>
                  <div
                    style={{ fontWeight: 500, color: "var(--text-primary)" }}
                  >
                    {selectedCert.name}
                  </div>
                </div>
                <div style={{ marginBottom: "12px" }}>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Worker Email
                  </div>
                  <div
                    style={{ fontWeight: 500, color: "var(--text-primary)" }}
                  >
                    {selectedCert.userEmail}
                  </div>
                </div>
                <div style={{ marginBottom: "12px" }}>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Education
                  </div>
                  <div style={{ color: "var(--text-primary)" }}>
                    {selectedCert.education || "N/A"}
                  </div>
                </div>
                <div style={{ marginBottom: "16px" }}>
                  <div
                    style={{
                      fontSize: "0.75rem",
                      color: "var(--text-secondary)",
                    }}
                  >
                    Skills
                  </div>
                  <div style={{ color: "var(--text-primary)" }}>
                    {(selectedCert.skills || []).join(", ") || "N/A"}
                  </div>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "flex-end",
                    gap: "8px",
                  }}
                >
                  {selectedCert.verified ? (
                    <button
                      onClick={() =>
                        handleVerify(
                          selectedCert.userId,
                          selectedCert._id,
                          false,
                        )
                      }
                      style={{
                        padding: "10px 20px",
                        borderRadius: "6px",
                        border: "none",
                        fontSize: "0.9rem",
                        fontWeight: 600,
                        backgroundColor: "#fee2e2",
                        color: "#991b1b",
                        cursor: "pointer",
                      }}
                    >
                      Revoke Verification
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() =>
                          handleVerify(
                            selectedCert.userId,
                            selectedCert._id,
                            false,
                            true,
                          )
                        }
                        style={{
                          padding: "10px 20px",
                          borderRadius: "6px",
                          border: "none",
                          fontSize: "0.9rem",
                          fontWeight: 600,
                          backgroundColor: "#fee2e2",
                          color: "#991b1b",
                          cursor: "pointer",
                        }}
                      >
                        Reject
                      </button>
                      <button
                        onClick={() =>
                          handleVerify(
                            selectedCert.userId,
                            selectedCert._id,
                            true,
                          )
                        }
                        style={{
                          padding: "10px 20px",
                          borderRadius: "6px",
                          border: "none",
                          fontSize: "0.9rem",
                          fontWeight: 600,
                          backgroundColor: "#dcfce7",
                          color: "#166534",
                          cursor: "pointer",
                        }}
                      >
                        Approve & Verify
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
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

// Skeleton loader for Certificates
function CertificatesSkeleton() {
  const shimmerStyle = {
    background: `linear-gradient(90deg, var(--surface) 0%, var(--border) 50%, var(--surface) 100%)`,
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite ease-in-out",
    borderRadius: "6px",
  };

  const cardStyle = {
    backgroundColor: "var(--surface)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    overflow: "hidden",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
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
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))",
          gap: "12px",
        }}
      >
        {[...Array(6)].map((_, i) => (
          <div key={i} style={cardStyle}>
            {/* Image placeholder */}
            <div
              style={{
                ...shimmerStyle,
                height: "120px",
                borderRadius: 0,
                animationDelay: `${i * 0.1}s`,
              }}
            />
            {/* Content area */}
            <div style={{ padding: "12px" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "flex-start",
                  marginBottom: "12px",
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
                      width: "50%",
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                </div>
                <div
                  style={{
                    ...shimmerStyle,
                    height: "20px",
                    width: "50px",
                    borderRadius: "4px",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              </div>
              {/* View button placeholder */}
              <div
                style={{
                  ...shimmerStyle,
                  height: "32px",
                  width: "100%",
                  borderRadius: "4px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
