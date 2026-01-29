import { useState, useEffect } from "react";
import axios from "axios";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Legend,
} from "recharts";
import {
  Users,
  Briefcase,
  FileText,
  TrendingUp,
  Building2,
  Shield,
  UserCheck,
} from "lucide-react";
import Layout from "../components/Layout";

import { useAuth } from "../context/AuthContext";

const STRIP_COLORS = ["#2563eb", "#0ea5e9", "#10b981", "#f59e0b", "#ef4444"];

const CACHE_KEY = "analytics_data_v2";
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

export default function Analytics() {
  const { user, token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (token) {
      // Force clear old cache on mount to ensure fresh role-specific data
      localStorage.removeItem(CACHE_KEY);
      fetchAnalytics();
    }
  }, [token]);

  const fetchAnalytics = async () => {
    // Check cache first
    const cached = localStorage.getItem(CACHE_KEY);
    if (cached) {
      const { timestamp, data: cachedData } = JSON.parse(cached);
      if (Date.now() - timestamp < CACHE_DURATION) {
        setData(cachedData);
        setLoading(false);
        return; // Use cache and skip fetch
      }
    }

    try {
      const API_URL =
        import.meta.env.VITE_API_URL || "http://localhost:5000/api";
      const res = await axios.get(`${API_URL}/analytics/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setData(res.data);
      // Update cache
      localStorage.setItem(
        CACHE_KEY,
        JSON.stringify({ timestamp: Date.now(), data: res.data }),
      );
    } catch (err) {
      setError("Failed to load analytics");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <AnalyticsSkeleton />;
  }

  if (error) {
    return (
      <div
        style={{ textAlign: "center", padding: "3rem", color: "var(--error)" }}
      >
        {error}
      </div>
    );
  }

  const userDistribution = [
    { name: "Workers", value: data?.users?.worker || 0 },
    { name: "Agencies", value: data?.users?.agency || 0 },
    { name: "TESDA", value: data?.users?.tesda || 0 },
  ].filter((item) => item.value > 0);

  const jobsVsApplications = [
    { name: "Open Jobs", value: data?.jobs?.open || 0 },
    { name: "Closed Jobs", value: data?.jobs?.closed || 0 },
    { name: "Applications", value: data?.applications?.total || 0 },
  ];

  const applicationStatus = [
    {
      name: "Pending",
      value: data?.applications?.pending || 0,
      color: "#f59e0b",
    },
    {
      name: "Accepted",
      value: data?.applications?.accepted || 0,
      color: "#10b981",
    },
    {
      name: "Rejected",
      value: data?.applications?.rejected || 0,
      color: "#ef4444",
    },
  ];

  const trendData = (data?.trends?.jobs || []).map((item, index) => ({
    name: `W${item._id.week}`,
    jobs: item.count,
    applications: data?.trends?.applications?.[index]?.count || 0,
  }));

  const allStatCards = [
    {
      label: "Total Users",
      value: data?.users?.total || 0,
      icon: Users,
      color: "#2563eb",
      bg: "rgba(37, 99, 235, 0.1)",
      roles: ["tesda"],
    },
    {
      label: "Agencies",
      value: data?.users?.agency || 0,
      icon: Building2,
      color: "#0ea5e9",
      bg: "rgba(14, 165, 233, 0.1)",
      roles: ["tesda"],
    },
    {
      label: "TESDA Admins",
      value: data?.users?.tesda || 0,
      icon: Shield,
      color: "#8b5cf6",
      bg: "rgba(139, 92, 246, 0.1)",
      roles: ["tesda"],
    },
    {
      label: "Workers",
      value: data?.users?.worker || 0,
      icon: UserCheck,
      color: "#10b981",
      bg: "rgba(16, 185, 129, 0.1)",
      roles: ["tesda"],
    },
    {
      label: "Total Jobs",
      value: data?.jobs?.total || 0,
      icon: Briefcase,
      color: "#f59e0b",
      bg: "rgba(245, 158, 11, 0.1)",
      roles: ["tesda", "agency"],
    },
    {
      label: "Applications",
      value: data?.applications?.total || 0,
      icon: FileText,
      color: "#ef4444",
      bg: "rgba(239, 68, 68, 0.1)",
      roles: ["tesda", "agency"],
    },
  ];

  const statCards = allStatCards.filter((card) =>
    card.roles.includes(
      user?.role?.toLowerCase() === "agency" ? "agency" : "tesda",
    ),
  );

  return (
    <Layout>
      <div className="fade-in">
        {/* Header */}
        <div style={{ marginBottom: "1rem" }}>
          <h1
            style={{
              fontSize: "1.25rem",
              fontWeight: 600,
              marginBottom: "0.25rem",
              color: "var(--text-primary)",
            }}
          >
            Analytics Dashboard
          </h1>
          <p style={{ color: "var(--text-secondary)", fontSize: "0.8125rem" }}>
            Overview of your platform statistics
          </p>
        </div>

        {/* Stat Cards */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
            gap: "0.75rem",
            marginBottom: "1rem",
          }}
        >
          {statCards.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="icon" style={{ background: stat.bg }}>
                <stat.icon size={18} style={{ color: stat.color }} />
              </div>
              <div>
                <div className="value">{stat.value}</div>
                <div className="label">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1rem",
            marginBottom: "1rem",
          }}
        >
          {/* User Distribution Pie */}
          <div className="chart-container">
            <h3>User Distribution</h3>
            {userDistribution.length > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={userDistribution}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {userDistribution.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={STRIP_COLORS[index % STRIP_COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  height: 180,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)",
                }}
              >
                No user data available
              </div>
            )}
          </div>

          {/* Application Status Pie */}
          <div className="chart-container">
            <h3>Application Status</h3>
            {data?.applications?.total > 0 ? (
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={applicationStatus}
                    cx="50%"
                    cy="50%"
                    innerRadius={40}
                    outerRadius={70}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {applicationStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend wrapperStyle={{ fontSize: "0.75rem" }} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  height: 180,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)",
                }}
              >
                No application data available
              </div>
            )}
          </div>
        </div>

        {/* Charts Row 2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: "1rem",
          }}
        >
          {/* Jobs vs Applications Bar */}
          <div className="chart-container">
            <h3>Jobs & Applications Overview</h3>
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={jobsVsApplications} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis
                  type="number"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                />
                <YAxis
                  dataKey="name"
                  type="category"
                  tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  width={100}
                />
                <Tooltip />
                <Bar
                  dataKey="value"
                  fill="var(--primary)"
                  radius={[0, 4, 4, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Trends Line Chart */}
          <div className="chart-container">
            <h3>Weekly Trends</h3>
            {trendData.length > 0 ? (
              <ResponsiveContainer width="100%" height={200}>
                <LineChart data={trendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  />
                  <YAxis
                    tick={{ fill: "var(--text-secondary)", fontSize: 12 }}
                  />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="jobs"
                    stroke="#2563eb"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="applications"
                    stroke="#10b981"
                    strokeWidth={2}
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div
                style={{
                  height: 280,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "var(--text-muted)",
                }}
              >
                No trend data available
              </div>
            )}
          </div>
        </div>

        {/* Recent Activity */}
        <div className="chart-container" style={{ marginTop: "1.5rem" }}>
          <h3 style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <TrendingUp size={16} style={{ color: "var(--primary)" }} />
            Recent Activity (Last 7 Days)
          </h3>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
              gap: "1rem",
              marginTop: "1rem",
            }}
          >
            {user?.role?.toLowerCase() !== "agency" && (
              <div
                style={{
                  padding: "1rem",
                  background: "var(--background)",
                  borderRadius: 4,
                  textAlign: "center",
                }}
              >
                <div
                  style={{
                    fontSize: "1.5rem",
                    fontWeight: 700,
                    color: "var(--primary)",
                  }}
                >
                  {data?.recentActivity?.users || 0}
                </div>
                <div
                  style={{
                    fontSize: "0.875rem",
                    color: "var(--text-secondary)",
                  }}
                >
                  New Users
                </div>
              </div>
            )}
            <div
              style={{
                padding: "1rem",
                background: "var(--background)",
                borderRadius: 4,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  color: "#f59e0b",
                }}
              >
                {data?.recentActivity?.jobs || 0}
              </div>
              <div
                style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}
              >
                New Jobs
              </div>
            </div>
            <div
              style={{
                padding: "1rem",
                background: "var(--background)",
                borderRadius: 4,
                textAlign: "center",
              }}
            >
              <div
                style={{
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  color: "#10b981",
                }}
              >
                {data?.recentActivity?.applications || 0}
              </div>
              <div
                style={{ fontSize: "0.875rem", color: "var(--text-secondary)" }}
              >
                New Applications
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

function AnalyticsSkeleton() {
  // Shimmer animation styles
  const shimmerStyle = {
    background: `linear-gradient(
      90deg,
      var(--surface) 0%,
      var(--border) 50%,
      var(--surface) 100%
    )`,
    backgroundSize: "200% 100%",
    animation: "shimmer 1.5s infinite ease-in-out",
    borderRadius: "6px",
  };

  const cardStyle = {
    backgroundColor: "var(--surface)",
    borderRadius: "12px",
    border: "1px solid var(--border)",
    padding: "1.25rem",
    boxShadow: "0 1px 3px rgba(0,0,0,0.05)",
  };

  return (
    <Layout>
      <style>
        {`
          @keyframes shimmer {
            0% { background-position: 200% 0; }
            100% { background-position: -200% 0; }
          }
          @keyframes pulse {
            0%, 100% { opacity: 0.4; }
            50% { opacity: 0.7; }
          }
        `}
      </style>

      <div style={{ padding: "1.5rem" }}>
        {/* Header */}
        <div style={{ marginBottom: "1.5rem" }}>
          <div
            style={{
              ...shimmerStyle,
              height: "28px",
              width: "180px",
              marginBottom: "10px",
            }}
          />
          <div style={{ ...shimmerStyle, height: "16px", width: "320px" }} />
        </div>

        {/* Stat Cards Grid */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
            gap: "1rem",
            marginBottom: "2rem",
          }}
        >
          {[...Array(6)].map((_, i) => (
            <div key={i} style={cardStyle}>
              <div
                style={{ display: "flex", alignItems: "center", gap: "12px" }}
              >
                <div
                  style={{
                    ...shimmerStyle,
                    width: "44px",
                    height: "44px",
                    borderRadius: "10px",
                    flexShrink: 0,
                  }}
                />
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div
                    style={{
                      ...shimmerStyle,
                      height: "24px",
                      width: "60%",
                      marginBottom: "8px",
                    }}
                  />
                  <div
                    style={{ ...shimmerStyle, height: "14px", width: "80%" }}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Charts Row 1 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "1.5rem",
            marginBottom: "1.5rem",
          }}
        >
          {/* Pie Chart Skeleton */}
          <div style={{ ...cardStyle, height: "300px" }}>
            <div
              style={{
                ...shimmerStyle,
                height: "20px",
                width: "140px",
                marginBottom: "1.5rem",
              }}
            />
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                height: "200px",
              }}
            >
              <div
                style={{
                  ...shimmerStyle,
                  width: "160px",
                  height: "160px",
                  borderRadius: "50%",
                }}
              />
            </div>
            {/* Legend */}
            <div
              style={{
                display: "flex",
                justifyContent: "center",
                gap: "1.5rem",
                marginTop: "1rem",
              }}
            >
              {[...Array(3)].map((_, i) => (
                <div
                  key={i}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <div
                    style={{
                      ...shimmerStyle,
                      width: "12px",
                      height: "12px",
                      borderRadius: "3px",
                    }}
                  />
                  <div
                    style={{ ...shimmerStyle, width: "50px", height: "12px" }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Bar Chart Skeleton */}
          <div style={{ ...cardStyle, height: "300px" }}>
            <div
              style={{
                ...shimmerStyle,
                height: "20px",
                width: "160px",
                marginBottom: "1.5rem",
              }}
            />
            <div
              style={{
                display: "flex",
                alignItems: "flex-end",
                justifyContent: "space-around",
                height: "200px",
                paddingTop: "20px",
              }}
            >
              {[65, 45, 80, 55, 70, 40].map((h, i) => (
                <div
                  key={i}
                  style={{
                    ...shimmerStyle,
                    width: "32px",
                    height: `${h}%`,
                    borderRadius: "4px 4px 0 0",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              ))}
            </div>
            {/* X-axis labels */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-around",
                marginTop: "12px",
              }}
            >
              {[...Array(6)].map((_, i) => (
                <div
                  key={i}
                  style={{ ...shimmerStyle, width: "28px", height: "10px" }}
                />
              ))}
            </div>
          </div>
        </div>

        {/* Charts Row 2 */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
            gap: "1.5rem",
          }}
        >
          {/* Line Chart Skeleton */}
          <div style={{ ...cardStyle, height: "320px" }}>
            <div
              style={{
                ...shimmerStyle,
                height: "20px",
                width: "120px",
                marginBottom: "1.5rem",
              }}
            />
            <div
              style={{
                position: "relative",
                height: "220px",
                padding: "10px 0",
              }}
            >
              {/* Y-axis */}
              <div
                style={{
                  position: "absolute",
                  left: 0,
                  top: 0,
                  bottom: "30px",
                  width: "40px",
                }}
              >
                {[...Array(5)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      ...shimmerStyle,
                      width: "30px",
                      height: "10px",
                      position: "absolute",
                      top: `${i * 25}%`,
                    }}
                  />
                ))}
              </div>
              {/* Grid lines */}
              <div style={{ marginLeft: "50px", height: "100%" }}>
                {[...Array(4)].map((_, i) => (
                  <div
                    key={i}
                    style={{
                      borderBottom: "1px dashed var(--border)",
                      height: "25%",
                    }}
                  />
                ))}
              </div>
              {/* Fake line path */}
              <svg
                style={{
                  position: "absolute",
                  left: "50px",
                  top: "10px",
                  width: "calc(100% - 60px)",
                  height: "calc(100% - 40px)",
                  overflow: "visible",
                }}
              >
                <path
                  d="M0,80 Q50,60 100,70 T200,50 T300,65 T400,40"
                  fill="none"
                  stroke="var(--border)"
                  strokeWidth="3"
                  strokeLinecap="round"
                  style={{ animation: "pulse 1.5s infinite ease-in-out" }}
                />
              </svg>
            </div>
          </div>

          {/* Activity List Skeleton */}
          <div style={{ ...cardStyle, height: "320px", overflow: "hidden" }}>
            <div
              style={{
                ...shimmerStyle,
                height: "20px",
                width: "140px",
                marginBottom: "1rem",
              }}
            />
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "0.75rem",
              }}
            >
              {[...Array(4)].map((_, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "12px",
                    padding: "8px",
                    borderRadius: "8px",
                    backgroundColor: "var(--background)",
                  }}
                >
                  <div
                    style={{
                      ...shimmerStyle,
                      width: "32px",
                      height: "32px",
                      borderRadius: "50%",
                      flexShrink: 0,
                      animationDelay: `${i * 0.15}s`,
                    }}
                  />
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        ...shimmerStyle,
                        height: "12px",
                        width: `${70 + (i % 3) * 10}%`,
                        marginBottom: "6px",
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                    <div
                      style={{
                        ...shimmerStyle,
                        height: "10px",
                        width: "40%",
                        animationDelay: `${i * 0.15}s`,
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
