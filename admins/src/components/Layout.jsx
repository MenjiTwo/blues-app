import Sidebar from "./Sidebar";

export default function Layout({ children }) {
  return (
    <div style={{ display: "flex", minHeight: "100vh" }}>
      <Sidebar />
      <main
        style={{
          flex: 1,
          marginLeft: "220px",
          padding: "1.25rem",
          background: "var(--background)",
          minHeight: "100vh",
          transition: "margin-left 0.2s ease, background-color 0.2s ease",
        }}
      >
        {children}
      </main>
    </div>
  );
}
