import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import {
  LayoutDashboard,
  BarChart3,
  Briefcase,
  Users,
  Award,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Sun,
  Moon,
} from "lucide-react";
import { useState } from "react";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const navItems = [
    { to: "/dashboard", icon: LayoutDashboard, label: "Dashboard" },
    { to: "/analytics", icon: BarChart3, label: "Analytics" },
    // Only show Jobs to Agency
    ...(user?.role === "agency"
      ? [{ to: "/jobs", icon: Briefcase, label: "Jobs" }]
      : []),
    { to: "/users", icon: Users, label: "Users" },
    // Only show Certificates to TESDA
    ...(user?.role === "tesda"
      ? [{ to: "/certificates", icon: Award, label: "Certificates" }]
      : []),
  ];

  return (
    <aside
      className="sidebar"
      style={{
        width: collapsed ? "60px" : "220px",
        minHeight: "100vh",
        background: "var(--surface)",
        borderRight: "1px solid var(--border)",
        display: "flex",
        flexDirection: "column",
        transition: "width 0.2s ease, background-color 0.2s ease",
        position: "fixed",
        left: 0,
        top: 0,
        zIndex: 100,
      }}
    >
      {/* Header */}
      <div
        style={{
          padding: collapsed ? "0.75rem 0.5rem" : "0.75rem 1rem",
          borderBottom: "1px solid var(--border)",
          display: "flex",
          alignItems: "center",
          justifyContent: collapsed ? "center" : "space-between",
        }}
      >
        {!collapsed && (
          <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
            <img
              src="/logo.png"
              alt="Logo"
              style={{
                height: 28,
                width: "auto",
                objectFit: "contain",
              }}
            />
            <span style={{ fontWeight: 600, fontSize: "0.875rem" }}>BLUES</span>
          </div>
        )}
        <button
          onClick={() => setCollapsed(!collapsed)}
          style={{
            background: "transparent",
            border: "none",
            width: 26,
            height: 26,
            borderRadius: 4,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: "var(--text-secondary)",
            cursor: "pointer",
          }}
        >
          {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: "0.5rem" }}>
        <ul
          style={{
            listStyle: "none",
            padding: 0,
            margin: 0,
            display: "flex",
            flexDirection: "column",
            gap: "2px",
          }}
        >
          {navItems.map((item) => (
            <li key={item.to}>
              <NavLink
                to={item.to}
                style={({ isActive }) => ({
                  display: "flex",
                  alignItems: "center",
                  gap: "0.5rem",
                  padding: collapsed ? "0.5rem" : "0.5rem 0.75rem",
                  borderRadius: 4,
                  color: isActive ? "var(--primary)" : "var(--text-secondary)",
                  background: isActive
                    ? "rgba(37, 99, 235, 0.1)"
                    : "transparent",
                  fontWeight: isActive ? 500 : 400,
                  fontSize: "0.8125rem",
                  textDecoration: "none",
                  transition: "all 0.15s ease",
                  justifyContent: collapsed ? "center" : "flex-start",
                })}
              >
                <item.icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      {/* Footer */}
      <div
        style={{
          padding: collapsed ? "0.5rem" : "0.5rem 1rem",
          borderTop: "1px solid var(--border)",
        }}
      >
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            width: "100%",
            padding: collapsed ? "0.5rem" : "0.5rem 0.75rem",
            background: "transparent",
            border: "1px solid var(--border)",
            borderRadius: 4,
            color: "var(--text-secondary)",
            fontSize: "0.8125rem",
            cursor: "pointer",
            justifyContent: collapsed ? "center" : "flex-start",
            marginBottom: "0.5rem",
            transition: "all 0.15s ease",
          }}
        >
          {theme === "light" ? <Moon size={16} /> : <Sun size={16} />}
          {!collapsed && <span>{theme === "light" ? "Dark" : "Light"}</span>}
        </button>

        {!collapsed && user && (
          <div
            style={{
              marginBottom: "0.5rem",
              padding: "0.5rem",
              background: "var(--background)",
              borderRadius: 4,
            }}
          >
            <div
              style={{
                fontSize: "0.75rem",
                fontWeight: 500,
                color: "var(--text-primary)",
              }}
            >
              {user.profile?.firstName || user.email}
            </div>
            <div
              style={{
                fontSize: "0.6875rem",
                color: "var(--text-muted)",
                textTransform: "capitalize",
              }}
            >
              {user.role}
            </div>
          </div>
        )}
        <button
          onClick={handleLogout}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "0.5rem",
            width: "100%",
            padding: collapsed ? "0.5rem" : "0.5rem 0.75rem",
            background: "transparent",
            border: "none",
            borderRadius: 4,
            color: "var(--text-secondary)",
            fontSize: "0.8125rem",
            cursor: "pointer",
            justifyContent: collapsed ? "center" : "flex-start",
            transition: "all 0.15s ease",
          }}
        >
          <LogOut size={16} />
          {!collapsed && <span>Logout</span>}
        </button>
      </div>
    </aside>
  );
}
