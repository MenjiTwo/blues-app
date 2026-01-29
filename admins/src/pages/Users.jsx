import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import {
  Users as UsersIcon,
  GraduationCap,
  Shield,
  Search,
  Building2,
  Award,
  Calendar,
  Filter,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Users() {
  const { token } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_URL}/auth/users`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setUsers(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  const filteredUsers = users.filter((user) => {
    const matchesFilter = filter === "all" || user.role === filter;
    const matchesSearch = user.email
      ?.toLowerCase()
      .includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getRoleBadge = (role) => {
    const styles = {
      worker: { bg: "#dbeafe", color: "#1e40af" },
      agency: { bg: "#dcfce7", color: "#166534" },
      tesda: { bg: "#fef3c7", color: "#92400e" },
    };
    const s = styles[role] || styles.worker;
    return (
      <span
        style={{
          padding: "4px 10px",
          borderRadius: "4px",
          fontSize: "0.75rem",
          fontWeight: 500,
          backgroundColor: s.bg,
          color: s.color,
          textTransform: "capitalize",
        }}
      >
        {role}
      </span>
    );
  };

  const stats = {
    total: users.length,
    workers: users.filter((u) => u.role === "worker").length,
    agencies: users.filter((u) => u.role === "agency").length,
    tesda: users.filter((u) => u.role === "tesda").length,
  };

  return (
    <Layout>
      <div style={{ padding: "20px 24px", width: "100%" }}>
        {/* Header */}
        <div style={{ marginBottom: "24px" }}>
          <h1
            style={{
              fontSize: "1.5rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              margin: 0,
            }}
          >
            Users
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              marginTop: "4px",
            }}
          >
            Manage all registered users in the system
          </p>
        </div>

        {/* Stats */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(4, 1fr)",
            gap: "16px",
            marginBottom: "24px",
          }}
        >
          <StatCard
            label="Total Users"
            value={stats.total}
            icon={<UsersIcon size={20} />}
            color="#2563eb"
          />
          <StatCard
            label="Workers"
            value={stats.workers}
            icon={<UsersIcon size={20} />}
            color="#10b981"
          />
          <StatCard
            label="Agencies"
            value={stats.agencies}
            icon={<Building2 size={20} />}
            color="#0ea5e9"
          />
          <StatCard
            label="TESDA"
            value={stats.tesda}
            icon={<Shield size={20} />}
            color="#8b5cf6"
          />
        </div>

        {/* Filters */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "16px",
            marginBottom: "20px",
            flexWrap: "wrap",
          }}
        >
          <div style={{ position: "relative", flex: 1, maxWidth: "300px" }}>
            <Search
              size={16}
              style={{
                position: "absolute",
                left: "12px",
                top: "50%",
                transform: "translateY(-50%)",
                color: "var(--text-secondary)",
              }}
            />
            <input
              type="text"
              placeholder="Search by email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{
                width: "100%",
                padding: "10px 12px 10px 36px",
                borderRadius: "6px",
                border: "1px solid var(--border-color)",
                backgroundColor: "var(--bg-secondary)",
                color: "var(--text-primary)",
                fontSize: "0.875rem",
                outline: "none",
              }}
            />
          </div>
          <div style={{ display: "flex", gap: "6px" }}>
            {["all", "worker", "agency", "tesda"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                style={{
                  padding: "8px 14px",
                  borderRadius: "6px",
                  border:
                    filter === f ? "none" : "1px solid var(--border-color)",
                  backgroundColor:
                    filter === f ? "var(--primary)" : "var(--bg-secondary)",
                  color: filter === f ? "white" : "var(--text-primary)",
                  fontSize: "0.8rem",
                  fontWeight: 500,
                  cursor: "pointer",
                  textTransform: "capitalize",
                }}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Users Table */}
        {loading ? (
          <UsersSkeleton />
        ) : filteredUsers.length === 0 ? (
          <div
            className="card"
            style={{
              textAlign: "center",
              padding: "60px 40px",
            }}
          >
            <h3
              style={{
                color: "var(--text-primary)",
                fontSize: "1.1rem",
                fontWeight: 600,
                marginBottom: "8px",
              }}
            >
              No users found
            </h3>
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              {search
                ? "Try adjusting your search or filter"
                : "No registered users yet"}
            </p>
          </div>
        ) : (
          <div
            style={{
              backgroundColor: "var(--surface)",
              borderRadius: "12px",
              border: "1px solid var(--border-light)",
              overflow: "hidden",
              boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
            }}
          >
            {/* Table Header */}
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
                gap: "16px",
                padding: "14px 24px",
                backgroundColor: "var(--bg-secondary)",
                borderBottom: "1px solid var(--border-light)",
                fontSize: "0.7rem",
                fontWeight: 600,
                color: "var(--text-secondary)",
                textTransform: "uppercase",
                letterSpacing: "0.06em",
              }}
            >
              <span>User</span>
              <span>Role</span>
              <span>Details</span>
              <span>Joined</span>
            </div>
            {/* Table Rows */}
            {filteredUsers.map((user, idx) => (
              <div
                key={user._id}
                style={{
                  display: "grid",
                  gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
                  gap: "16px",
                  padding: "18px 24px",
                  alignItems: "center",
                  borderBottom:
                    idx < filteredUsers.length - 1
                      ? "1px solid var(--border-light)"
                      : "none",
                  transition: "background-color 0.15s ease",
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.backgroundColor =
                    "var(--bg-secondary)")
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.backgroundColor = "transparent")
                }
              >
                <div
                  style={{ display: "flex", alignItems: "center", gap: "12px" }}
                >
                  <div
                    style={{
                      width: "40px",
                      height: "40px",
                      borderRadius: "50%",
                      backgroundColor: "var(--primary)",
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      color: "white",
                      fontWeight: 600,
                      fontSize: "0.9rem",
                      overflow: "hidden", // Ensure image stays circular
                    }}
                  >
                    {user.profile?.profilePicture ? (
                      <img
                        src={
                          user.profile.profilePicture.startsWith("data:")
                            ? user.profile.profilePicture
                            : `data:image/jpeg;base64,${user.profile.profilePicture}`
                        }
                        alt="Profile"
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />
                    ) : (
                      user.email?.[0]?.toUpperCase() || "?"
                    )}
                  </div>
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        fontSize: "0.9rem",
                      }}
                    >
                      {user.email}
                    </div>
                    {user.profile?.firstName && (
                      <div
                        style={{
                          fontSize: "0.75rem",
                          color: "var(--text-secondary)",
                          marginTop: "2px",
                        }}
                      >
                        {user.profile.firstName} {user.profile.lastName}
                      </div>
                    )}
                  </div>
                </div>
                <div>{getRoleBadge(user.role)}</div>
                <div>
                  {user.role === "worker" ? (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          marginBottom: "4px",
                        }}
                      >
                        <GraduationCap size={14} />{" "}
                        {user.profile?.education || "N/A"}
                      </div>
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                        }}
                      >
                        <Award size={14} />{" "}
                        {(user.profile?.certificates || []).length} cert(s)
                      </div>
                    </div>
                  ) : user.role === "agency" ? (
                    <div
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <div
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "4px",
                          fontWeight: 500,
                          color: "var(--text-primary)",
                        }}
                      >
                        <Building2 size={14} />
                        {user.profile?.agencyName ||
                          user.profile?.firstName ||
                          "Unnamed Agency"}
                      </div>
                    </div>
                  ) : (
                    <span
                      style={{
                        fontSize: "1.2rem",
                        color: "var(--text-muted)",
                        marginLeft: "10px",
                      }}
                    >
                      -
                    </span>
                  )}
                </div>
                <div
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "6px",
                    fontSize: "0.8rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  <Calendar size={14} />{" "}
                  {user.createdAt
                    ? new Date(user.createdAt).toLocaleDateString("en-US", {
                        month: "short",
                        day: "numeric",
                        year: "numeric",
                      })
                    : "N/A"}
                </div>
              </div>
            ))}
          </div>
        )}

        {!loading && filteredUsers.length > 0 && (
          <div
            style={{
              marginTop: "12px",
              fontSize: "0.8rem",
              color: "var(--text-secondary)",
              textAlign: "right",
            }}
          >
            Showing {filteredUsers.length} of {users.length} users
          </div>
        )}
      </div>
    </Layout>
  );
}

function StatCard({ label, value, icon, color }) {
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

// Skeleton loader for Users table
function UsersSkeleton() {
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
      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {/* Table Header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
            gap: "16px",
            padding: "16px 24px",
            backgroundColor: "var(--bg-primary)",
            borderBottom: "1px solid var(--border-light)",
          }}
        >
          {["User", "Role", "Details", "Joined"].map((h) => (
            <div
              key={h}
              style={{ ...shimmerStyle, height: "12px", width: "60px" }}
            />
          ))}
        </div>
        {/* Table Rows */}
        {[...Array(6)].map((_, i) => (
          <div
            key={i}
            style={{
              display: "grid",
              gridTemplateColumns: "2fr 1fr 1.5fr 1fr",
              gap: "16px",
              padding: "16px 24px",
              alignItems: "center",
              borderBottom: i < 5 ? "1px solid var(--border-light)" : "none",
            }}
          >
            {/* User column */}
            <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
              <div
                style={{
                  ...shimmerStyle,
                  width: "40px",
                  height: "40px",
                  borderRadius: "50%",
                  flexShrink: 0,
                  animationDelay: `${i * 0.1}s`,
                }}
              />
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    ...shimmerStyle,
                    height: "14px",
                    width: "70%",
                    marginBottom: "6px",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
                <div
                  style={{
                    ...shimmerStyle,
                    height: "12px",
                    width: "90%",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              </div>
            </div>
            {/* Role column */}
            <div
              style={{
                ...shimmerStyle,
                height: "22px",
                width: "60px",
                borderRadius: "4px",
                animationDelay: `${i * 0.1}s`,
              }}
            />
            {/* Details column */}
            <div>
              <div
                style={{
                  ...shimmerStyle,
                  height: "12px",
                  width: "80%",
                  marginBottom: "4px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
              <div
                style={{
                  ...shimmerStyle,
                  height: "10px",
                  width: "50%",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            </div>
            {/* Joined column */}
            <div
              style={{
                ...shimmerStyle,
                height: "12px",
                width: "70px",
                animationDelay: `${i * 0.1}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
