import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";
import {
  Plus,
  Briefcase,
  MapPin,
  Clock,
  DollarSign,
  Users,
  Trash2,
  X,
  ChevronDown,
  ChevronUp,
  AlertCircle,
  CheckCircle,
  XCircle,
  Search,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

export default function Jobs() {
  const { user, token } = useAuth();
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [expandedJob, setExpandedJob] = useState(null);
  const [applicants, setApplicants] = useState({});
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState({
    title: "",
    salary: "",
    location: "",
    yearsOfContract: "",
    description: "",
    isUrgent: false,
  });
  const [submitting, setSubmitting] = useState(false);

  const isAgency = user?.role === "agency";

  if (!isAgency) {
    return (
      <Layout>
        <div style={{ padding: "40px", textAlign: "center" }}>
          <AlertCircle
            size={48}
            style={{ color: "var(--text-secondary)", marginBottom: "16px" }}
          />
          <h2 style={{ color: "var(--text-primary)", marginBottom: "8px" }}>
            Access Restricted
          </h2>
          <p style={{ color: "var(--text-secondary)" }}>
            Only agencies can manage job postings.
          </p>
        </div>
      </Layout>
    );
  }

  useEffect(() => {
    const delayDebounceFn = setTimeout(() => {
      fetchJobs();
    }, 500);

    return () => clearTimeout(delayDebounceFn);
  }, [search]);

  const fetchJobs = async () => {
    try {
      const endpoint = isAgency ? "/jobs/my-jobs" : "/jobs";
      const queryParam = search ? `?keyword=${search}` : "";
      // Note: Agency specific search might need backend update if endpoint is /my-jobs,
      // but for now main /jobs endpoint supports it content-wise.
      // If isAgency, we might want to filter client side or update backend to support search on my-jobs too.
      // Let's assume /jobs is the main one we are searching.

      const url = `${API_URL}${endpoint}${queryParam}`;

      const res = await fetch(url, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setJobs(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error("Error fetching jobs:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchApplicants = async (jobId) => {
    if (applicants[jobId]) return;
    try {
      const res = await fetch(`${API_URL}/applications/job/${jobId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      setApplicants((prev) => ({
        ...prev,
        [jobId]: Array.isArray(data) ? data : [],
      }));
    } catch (error) {
      console.error("Error fetching applicants:", error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_URL}/jobs`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowModal(false);
        setFormData({
          title: "",
          salary: "",
          location: "",
          yearsOfContract: "",
          description: "",
          isUrgent: false,
        });
        fetchJobs();
      }
    } catch (error) {
      console.error("Error creating job:", error);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (jobId) => {
    if (!confirm("Are you sure you want to delete this job?")) return;
    try {
      await fetch(`${API_URL}/jobs/${jobId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchJobs();
    } catch (error) {
      console.error("Error deleting job:", error);
    }
  };

  const updateApplicationStatus = async (appId, status) => {
    try {
      await fetch(`${API_URL}/applications/${appId}/status`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status }),
      });
      const jobId = Object.keys(applicants).find((jId) =>
        applicants[jId].some((a) => a._id === appId),
      );
      if (jobId) {
        const res = await fetch(`${API_URL}/applications/job/${jobId}`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = await res.json();
        setApplicants((prev) => ({
          ...prev,
          [jobId]: Array.isArray(data) ? data : [],
        }));
      }
    } catch (error) {
      console.error("Error updating status:", error);
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 12px",
    borderRadius: "6px",
    // border: "1px solid var(--border-color)", // Removed to use global style with stronger color
    backgroundColor: "var(--bg-primary)",
    color: "var(--text-primary)",
    fontSize: "0.875rem",
    outline: "none",
  };

  return (
    <Layout>
      <div style={{ padding: "20px 24px", width: "100%" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "24px",
          }}
        >
          <div>
            <h1
              style={{
                fontSize: "1.5rem",
                fontWeight: 600,
                color: "var(--text-primary)",
                margin: 0,
              }}
            >
              {isAgency ? "My Job Postings" : "All Jobs"}
            </h1>
            <p
              style={{
                fontSize: "0.875rem",
                color: "var(--text-secondary)",
                marginTop: "4px",
              }}
            >
              {isAgency
                ? "Manage your listings and review applicants"
                : "Browse all available positions"}
            </p>
          </div>
          {isAgency && (
            <button
              onClick={() => setShowModal(true)}
              style={{
                display: "flex",
                alignItems: "center",
                gap: "6px",
                padding: "10px 16px",
                backgroundColor: "var(--primary)",
                color: "white",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontSize: "0.875rem",
                fontWeight: 500,
              }}
            >
              <Plus size={16} /> Create Job
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div style={{ marginBottom: "20px", maxWidth: "400px" }}>
          <div style={{ position: "relative" }}>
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
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search jobs by title or description..."
              style={{
                width: "100%",
                padding: "10px 12px 10px 36px",
                borderRadius: "6px",
                backgroundColor: "var(--bg-secondary)",
                color: "var(--text-primary)",
                fontSize: "0.875rem",
                outline: "none",
              }}
            />
          </div>
        </div>

        {/* Jobs List */}
        {loading ? (
          <JobsSkeleton />
        ) : jobs.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "60px 40px",
              backgroundColor: "var(--bg-secondary)",
              borderRadius: "8px",
              border: "1px solid var(--border-color)",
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
              {isAgency ? "No jobs posted yet" : "No jobs available"}
            </h3>
            <p
              style={{
                color: "var(--text-secondary)",
                fontSize: "0.875rem",
                marginBottom: "20px",
              }}
            >
              {isAgency
                ? "Create your first job posting to start receiving applications"
                : "Check back later for new opportunities"}
            </p>
            {isAgency && (
              <button
                onClick={() => setShowModal(true)}
                style={{
                  padding: "10px 16px",
                  backgroundColor: "var(--primary)",
                  color: "white",
                  border: "none",
                  borderRadius: "6px",
                  cursor: "pointer",
                  fontSize: "0.875rem",
                  fontWeight: 500,
                }}
              >
                Create Your First Job
              </button>
            )}
          </div>
        ) : (
          <div
            style={{ display: "flex", flexDirection: "column", gap: "12px" }}
          >
            {jobs.map((job) => (
              <div
                key={job._id}
                style={{
                  backgroundColor: "var(--surface)",
                  borderRadius: "12px",
                  border: "1px solid var(--border-light)",
                  padding: "24px",
                  transition: "all 0.2s ease",
                  boxShadow: "0 1px 3px rgba(0,0,0,0.04)",
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "var(--primary-light)";
                  e.currentTarget.style.boxShadow =
                    "0 4px 12px rgba(0,0,0,0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "var(--border-light)";
                  e.currentTarget.style.boxShadow =
                    "0 1px 3px rgba(0,0,0,0.04)";
                }}
              >
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "flex-start",
                  }}
                >
                  <div style={{ flex: 1 }}>
                    {/* Title and badges */}
                    <div
                      style={{
                        display: "flex",
                        alignItems: "center",
                        gap: "10px",
                        marginBottom: "12px",
                        flexWrap: "wrap",
                      }}
                    >
                      <h3
                        style={{
                          fontWeight: 600,
                          color: "var(--text-primary)",
                          fontSize: "1.05rem",
                          margin: 0,
                        }}
                      >
                        {job.title}
                      </h3>
                      {job.isUrgent && (
                        <span
                          style={{
                            padding: "4px 10px",
                            borderRadius: "20px",
                            fontSize: "0.7rem",
                            fontWeight: 600,
                            background:
                              "linear-gradient(135deg, #ef4444 0%, #dc2626 100%)",
                            color: "white",
                            letterSpacing: "0.02em",
                          }}
                        >
                          URGENT
                        </span>
                      )}
                      <span
                        style={{
                          padding: "4px 10px",
                          borderRadius: "20px",
                          fontSize: "0.7rem",
                          fontWeight: 600,
                          backgroundColor:
                            job.status === "open" ? "#dcfce7" : "#fee2e2",
                          color: job.status === "open" ? "#166534" : "#991b1b",
                        }}
                      >
                        {job.status?.toUpperCase()}
                      </span>
                    </div>
                    {/* Meta info */}
                    <div
                      style={{
                        display: "flex",
                        gap: "20px",
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                        flexWrap: "wrap",
                        marginBottom: "12px",
                      }}
                    >
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "4px 0",
                        }}
                      >
                        <MapPin size={15} style={{ opacity: 0.7 }} />{" "}
                        {job.location}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "4px 0",
                        }}
                      >
                        <DollarSign size={15} style={{ opacity: 0.7 }} />{" "}
                        {job.salary}
                      </span>
                      <span
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "4px 0",
                        }}
                      >
                        <Clock size={15} style={{ opacity: 0.7 }} />{" "}
                        {job.yearsOfContract}
                      </span>
                    </div>
                    {/* Description */}
                    <p
                      style={{
                        fontSize: "0.85rem",
                        color: "var(--text-secondary)",
                        margin: 0,
                        lineHeight: 1.6,
                        opacity: 0.9,
                      }}
                    >
                      {job.description?.substring(0, 150)}
                      {job.description?.length > 150 ? "..." : ""}
                    </p>
                  </div>
                  {isAgency && (
                    <div
                      style={{
                        display: "flex",
                        gap: "8px",
                        marginLeft: "20px",
                        flexShrink: 0,
                      }}
                    >
                      <button
                        onClick={() => {
                          setExpandedJob(
                            expandedJob === job._id ? null : job._id,
                          );
                          fetchApplicants(job._id);
                        }}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "6px",
                          padding: "10px 16px",
                          backgroundColor:
                            expandedJob === job._id
                              ? "var(--primary)"
                              : "var(--bg-primary)",
                          color:
                            expandedJob === job._id
                              ? "white"
                              : "var(--text-primary)",
                          border:
                            expandedJob === job._id
                              ? "none"
                              : "1px solid var(--border-color)",
                          borderRadius: "8px",
                          cursor: "pointer",
                          fontSize: "0.8rem",
                          fontWeight: 500,
                          transition: "all 0.2s ease",
                        }}
                      >
                        <Users size={14} /> Applicants{" "}
                        {expandedJob === job._id ? (
                          <ChevronUp size={14} />
                        ) : (
                          <ChevronDown size={14} />
                        )}
                      </button>
                      <button
                        onClick={() => handleDelete(job._id)}
                        style={{
                          padding: "10px 12px",
                          backgroundColor: "transparent",
                          border: "1px solid #fecaca",
                          borderRadius: "8px",
                          cursor: "pointer",
                          color: "#dc2626",
                          transition: "all 0.2s ease",
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.backgroundColor = "#fef2f2";
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.backgroundColor = "transparent";
                        }}
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>

                {isAgency && expandedJob === job._id && (
                  <div
                    style={{
                      borderTop: "1px solid var(--border-color)",
                      padding: "16px 20px",
                      backgroundColor: "var(--bg-primary)",
                    }}
                  >
                    <h4
                      style={{
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        color: "var(--text-primary)",
                        marginBottom: "12px",
                      }}
                    >
                      Applicants ({applicants[job._id]?.length || 0})
                    </h4>
                    {!applicants[job._id] ? (
                      <p
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        Loading...
                      </p>
                    ) : applicants[job._id].length === 0 ? (
                      <p
                        style={{
                          fontSize: "0.8rem",
                          color: "var(--text-secondary)",
                        }}
                      >
                        No applicants yet.
                      </p>
                    ) : (
                      <div
                        style={{
                          display: "flex",
                          flexDirection: "column",
                          gap: "8px",
                        }}
                      >
                        {applicants[job._id].map((app) => (
                          <div
                            key={app._id}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "12px",
                              backgroundColor: "var(--bg-secondary)",
                              borderRadius: "6px",
                              border: "1px solid var(--border-color)",
                            }}
                          >
                            <div
                              style={{
                                display: "flex",
                                alignItems: "center",
                                gap: "10px",
                              }}
                            >
                              <div
                                style={{
                                  width: "36px",
                                  height: "36px",
                                  borderRadius: "6px",
                                  backgroundColor: "var(--primary)",
                                  display: "flex",
                                  alignItems: "center",
                                  justifyContent: "center",
                                  color: "white",
                                  fontWeight: 600,
                                  fontSize: "0.85rem",
                                }}
                              >
                                {app.workerId?.email?.[0]?.toUpperCase() || "?"}
                              </div>
                              <div>
                                <div
                                  style={{
                                    fontSize: "0.85rem",
                                    fontWeight: 500,
                                    color: "var(--text-primary)",
                                  }}
                                >
                                  {app.workerId?.email || "Unknown"}
                                </div>
                                <div
                                  style={{
                                    fontSize: "0.75rem",
                                    color: "var(--text-secondary)",
                                  }}
                                >
                                  {app.workerId?.profile?.education || "N/A"} •{" "}
                                  {(app.workerId?.profile?.skills || [])
                                    .slice(0, 2)
                                    .join(", ") || "No skills"}
                                </div>
                              </div>
                            </div>
                            <div
                              style={{
                                display: "flex",
                                gap: "6px",
                                alignItems: "center",
                              }}
                            >
                              <span
                                style={{
                                  padding: "4px 10px",
                                  borderRadius: "4px",
                                  fontSize: "0.75rem",
                                  fontWeight: 500,
                                  backgroundColor:
                                    app.status === "accepted"
                                      ? "#dcfce7"
                                      : app.status === "rejected"
                                        ? "#fee2e2"
                                        : "#fef3c7",
                                  color:
                                    app.status === "accepted"
                                      ? "#166534"
                                      : app.status === "rejected"
                                        ? "#991b1b"
                                        : "#92400e",
                                }}
                              >
                                {app.status?.charAt(0).toUpperCase() +
                                  app.status?.slice(1)}
                              </span>
                              {app.status === "pending" && (
                                <>
                                  <button
                                    onClick={() =>
                                      updateApplicationStatus(
                                        app._id,
                                        "accepted",
                                      )
                                    }
                                    style={{
                                      padding: "5px 10px",
                                      backgroundColor: "#dcfce7",
                                      border: "none",
                                      borderRadius: "4px",
                                      cursor: "pointer",
                                      fontSize: "0.75rem",
                                      color: "#166534",
                                    }}
                                  >
                                    Accept
                                  </button>
                                  <button
                                    onClick={() =>
                                      updateApplicationStatus(
                                        app._id,
                                        "rejected",
                                      )
                                    }
                                    style={{
                                      padding: "5px 10px",
                                      backgroundColor: "#fee2e2",
                                      border: "none",
                                      borderRadius: "4px",
                                      cursor: "pointer",
                                      fontSize: "0.75rem",
                                      color: "#991b1b",
                                    }}
                                  >
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Modal */}
        {showModal && (
          <div
            style={{
              position: "fixed",
              inset: 0,
              backgroundColor: "rgba(0,0,0,0.5)", // Darker backdrop for better focus
              backdropFilter: "blur(4px)", // Modern blur effect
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
                maxWidth: "500px",
                maxHeight: "90vh",
                overflow: "auto",
                padding: "24px",
                boxShadow:
                  "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "20px",
                }}
              >
                <h2
                  style={{
                    fontSize: "1.25rem",
                    fontWeight: 600,
                    color: "var(--text-primary)",
                    margin: 0,
                  }}
                >
                  Create New Job
                </h2>
                <button
                  onClick={() => setShowModal(false)}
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
              <form
                onSubmit={handleSubmit}
                style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "14px",
                }}
              >
                <div>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    Job Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.title}
                    onChange={(e) =>
                      setFormData({ ...formData, title: e.target.value })
                    }
                    placeholder="e.g. Construction Worker"
                    style={inputStyle}
                  />
                </div>
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "1fr 1fr",
                    gap: "12px",
                  }}
                >
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Salary Range *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.salary}
                      onChange={(e) =>
                        setFormData({ ...formData, salary: e.target.value })
                      }
                      placeholder="$1500-2000/mo"
                      style={inputStyle}
                    />
                  </div>
                  <div>
                    <label
                      style={{
                        fontSize: "0.8rem",
                        color: "var(--text-secondary)",
                        display: "block",
                        marginBottom: "4px",
                      }}
                    >
                      Location *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.location}
                      onChange={(e) =>
                        setFormData({ ...formData, location: e.target.value })
                      }
                      placeholder="Saudi Arabia"
                      style={inputStyle}
                    />
                  </div>
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    Contract Duration *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.yearsOfContract}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        yearsOfContract: e.target.value,
                      })
                    }
                    placeholder="2 years"
                    style={inputStyle}
                  />
                </div>
                <div>
                  <label
                    style={{
                      fontSize: "0.8rem",
                      color: "var(--text-secondary)",
                      display: "block",
                      marginBottom: "4px",
                    }}
                  >
                    Description *
                  </label>
                  <textarea
                    required
                    value={formData.description}
                    onChange={(e) =>
                      setFormData({ ...formData, description: e.target.value })
                    }
                    placeholder="Job requirements..."
                    rows={4}
                    style={{ ...inputStyle, resize: "vertical" }}
                  />
                </div>
                <label
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "8px",
                    fontSize: "0.85rem",
                    color: "var(--text-primary)",
                    cursor: "pointer",
                  }}
                >
                  <input
                    type="checkbox"
                    checked={formData.isUrgent}
                    onChange={(e) =>
                      setFormData({ ...formData, isUrgent: e.target.checked })
                    }
                  />{" "}
                  Mark as Urgent
                </label>
                <button
                  type="submit"
                  disabled={submitting}
                  style={{
                    padding: "12px",
                    backgroundColor: "var(--primary)",
                    color: "white",
                    border: "none",
                    borderRadius: "6px",
                    cursor: "pointer",
                    fontSize: "0.875rem",
                    fontWeight: 500,
                    marginTop: "8px",
                    opacity: submitting ? 0.7 : 1,
                  }}
                >
                  {submitting ? "Creating..." : "Create Job"}
                </button>
              </form>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}

// Skeleton loader for Jobs
function JobsSkeleton() {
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
    padding: "20px",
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
      <div style={{ display: "flex", flexDirection: "column", gap: "12px" }}>
        {[...Array(4)].map((_, i) => (
          <div key={i} style={cardStyle}>
            {/* Header row */}
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "16px",
              }}
            >
              <div style={{ flex: 1 }}>
                <div
                  style={{
                    ...shimmerStyle,
                    height: "20px",
                    width: "60%",
                    marginBottom: "8px",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
                <div
                  style={{
                    ...shimmerStyle,
                    height: "14px",
                    width: "40%",
                    animationDelay: `${i * 0.1}s`,
                  }}
                />
              </div>
              <div
                style={{
                  ...shimmerStyle,
                  height: "24px",
                  width: "60px",
                  borderRadius: "12px",
                  animationDelay: `${i * 0.1}s`,
                }}
              />
            </div>
            {/* Meta row */}
            <div style={{ display: "flex", gap: "24px", marginBottom: "12px" }}>
              {[...Array(4)].map((_, j) => (
                <div
                  key={j}
                  style={{ display: "flex", alignItems: "center", gap: "6px" }}
                >
                  <div
                    style={{
                      ...shimmerStyle,
                      width: "16px",
                      height: "16px",
                      borderRadius: "4px",
                      animationDelay: `${(i + j) * 0.08}s`,
                    }}
                  />
                  <div
                    style={{
                      ...shimmerStyle,
                      width: "60px",
                      height: "12px",
                      animationDelay: `${(i + j) * 0.08}s`,
                    }}
                  />
                </div>
              ))}
            </div>
            {/* Description */}
            <div
              style={{
                ...shimmerStyle,
                height: "12px",
                width: "100%",
                marginBottom: "6px",
                animationDelay: `${i * 0.1}s`,
              }}
            />
            <div
              style={{
                ...shimmerStyle,
                height: "12px",
                width: "85%",
                animationDelay: `${i * 0.1}s`,
              }}
            />
          </div>
        ))}
      </div>
    </>
  );
}
