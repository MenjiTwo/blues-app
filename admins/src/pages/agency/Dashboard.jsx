import { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import Layout from "../../components/Layout";
import {
  Briefcase,
  Users,
  FileText,
  TrendingUp,
  Plus,
  Clock,
  MapPin,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function AgencyDashboard() {
  const { user, token } = useAuth();
  const [stats, setStats] = useState({ jobs: 0, applications: 0, hired: 0 });
  const [recentJobs, setRecentJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const jobsRes = await fetch(`${API_URL}/jobs/my-jobs`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const jobs = await jobsRes.json();

      // Get applications for first 3 jobs
      let totalApps = 0;
      let hired = 0;
      for (const job of jobs.slice(0, 5)) {
        try {
          const appsRes = await fetch(
            `${API_URL}/applications/job/${job._id}`,
            {
              headers: { Authorization: `Bearer ${token}` },
            },
          );
          const apps = await appsRes.json();
          if (Array.isArray(apps)) {
            totalApps += apps.length;
            hired += apps.filter((a) => a.status === "accepted").length;
          }
        } catch (e) {}
      }

      setStats({ jobs: jobs.length, applications: totalApps, hired });
      setRecentJobs(jobs.slice(0, 3));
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
            Welcome back,{" "}
            {user?.role === "agency"
              ? user?.profile?.agencyName ||
                user?.profile?.firstName ||
                "Agency"
              : user?.profile?.firstName || user?.role || "Admin"}
          </h1>
          <p
            style={{
              fontSize: "0.875rem",
              color: "var(--text-secondary)",
              marginTop: "4px",
            }}
          >
            Manage your job postings and applicants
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
            icon={<Briefcase size={20} />}
            label="Active Jobs"
            value={stats.jobs}
            color="#2563eb"
          />
          <StatCard
            icon={<Users size={20} />}
            label="Total Applications"
            value={stats.applications}
            color="#10b981"
          />
          <StatCard
            icon={<FileText size={20} />}
            label="Workers Hired"
            value={stats.hired}
            color="#8b5cf6"
          />
          <StatCard
            icon={<TrendingUp size={20} />}
            label="This Month"
            value={`+${stats.applications}`}
            color="#f59e0b"
          />
        </div>

        {/* Quick Actions */}
        <div style={{ display: "flex", gap: "12px", marginBottom: "24px" }}>
          <a
            href="/jobs"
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
            <Plus size={16} /> Post New Job
          </a>
          <a
            href="/analytics"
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
            View Analytics
          </a>
        </div>

        {/* Recent Jobs */}
        <div className="card">
          <h2
            style={{
              fontSize: "1.125rem",
              fontWeight: 600,
              color: "var(--text-primary)",
              marginBottom: "16px",
            }}
          >
            Recent Job Postings
          </h2>
          {loading ? (
            <RecentJobsSkeleton />
          ) : recentJobs.length === 0 ? (
            <p style={{ color: "var(--text-secondary)", fontSize: "0.875rem" }}>
              No jobs posted yet. Create your first job posting!
            </p>
          ) : (
            <div
              style={{ display: "flex", flexDirection: "column", gap: "12px" }}
            >
              {recentJobs.map((job) => (
                <div
                  key={job._id}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    padding: "18px 20px",
                    backgroundColor: "var(--bg-primary)",
                    borderRadius: "10px",
                    border: "1px solid var(--border-light)",
                    transition: "all 0.2s ease",
                    boxShadow: "0 1px 2px rgba(0,0,0,0.02)",
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = "var(--primary-light)";
                    e.currentTarget.style.backgroundColor = "var(--surface)";
                    e.currentTarget.style.boxShadow =
                      "0 4px 12px rgba(0,0,0,0.06)";
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = "var(--border-light)";
                    e.currentTarget.style.backgroundColor = "var(--bg-primary)";
                    e.currentTarget.style.boxShadow =
                      "0 1px 2px rgba(0,0,0,0.02)";
                  }}
                >
                  <div>
                    <div
                      style={{
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        fontSize: "0.95rem",
                        marginBottom: "8px",
                      }}
                    >
                      {job.title}
                    </div>
                    <div
                      style={{
                        display: "flex",
                        gap: "18px",
                        fontSize: "0.82rem",
                        color: "var(--text-secondary)",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <MapPin size={14} style={{ opacity: 0.7 }} />{" "}
                        {job.location}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                        }}
                      >
                        <Clock size={14} style={{ opacity: 0.7 }} />{" "}
                        {job.yearsOfContract}
                      </span>
                    </div>
                  </div>
                  <span
                    style={{
                      padding: "6px 14px",
                      borderRadius: "20px",
                      fontSize: "0.7rem",
                      fontWeight: 600,
                      backgroundColor:
                        job.status === "open" ? "#dcfce7" : "#fee2e2",
                      color: job.status === "open" ? "#166534" : "#991b1b",
                      letterSpacing: "0.02em",
                    }}
                  >
                    {job.status.toUpperCase()}
                  </span>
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
          backgroundColor: `${color}10`, // Very subtle background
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

// Skeleton loader for Recent Jobs
function RecentJobsSkeleton() {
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
        {[...Array(3)].map((_, i) => (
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
                  width: "60%",
                  marginBottom: "8px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
              <div style={{ display: "flex", gap: "16px" }}>
                <div
                  style={{
                    ...shimmerStyle,
                    height: "12px",
                    width: "80px",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
                <div
                  style={{
                    ...shimmerStyle,
                    height: "12px",
                    width: "60px",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              </div>
            </div>
            <div
              style={{
                ...shimmerStyle,
                height: "24px",
                width: "50px",
                borderRadius: "12px",
                animationDelay: `${i * 0.1}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
