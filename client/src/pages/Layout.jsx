// src/pages/Layout.jsx
import { Outlet, useNavigate, useLocation } from "react-router-dom";

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();

  const getActiveStyle = (path) => ({
    background: "none",
    border: "none",
    fontSize: "1rem",
    fontWeight: location.pathname === path ? "700" : "500",
    color: location.pathname === path ? "#ec5e4e" : "#333",
    borderBottom: location.pathname === path ? "2px solid #ec5e4e" : "none",
    cursor: "pointer",
    textDecoration: "none",
  });

  return (
    <div style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      {/* Top Navigation Bar */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "1rem 2rem",
          backgroundColor: "white",
          boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
        }}
      >
        {/* Left: Logo */}
        <div style={{ display: "flex", alignItems: "center" }}>
          <img
            src="/images/logo.png"
            alt="ItinerEasy Logo"
            style={{ height: "50px", objectFit: "contain" }}
          />
        </div>

        {/* Center: Navigation */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            gap: "2rem",
            flexGrow: 1,
          }}
        >
          <button onClick={() => navigate("/")} style={getActiveStyle("/")}>
            Getting Started
          </button>
          <button
            onClick={() => navigate("/trips")}
            style={getActiveStyle("/trips")}
          >
            My Trips
          </button>
          <button
            onClick={() => navigate("/vacation-picker")}
            style={getActiveStyle("/vacation-picker")}
          >
            Vacation Picker
          </button>
          <button
            onClick={() => navigate("/my-profile")}
            style={getActiveStyle("/my-profile")}
          >
            Profile
          </button>
        </div>
        {/* Right: Mirrored Logo */}
        <div
          style={{
            display: "flex",
            justifyContent: "flex-end",
            alignItems: "center",
          }}
        >
          <img
            src="/images/logo.png"
            alt="ItinerEasy Logo Right"
            style={{ height: "50px", objectFit: "contain" }} // Flip horizontally
          />
        </div>
      </div>

      {/* Main Page Content */}
      <div style={{ flexGrow: 1, overflowY: "auto" }}>
        <Outlet />
      </div>
    </div>
  );
}

// Don't need search bar rn
{
  /* Right: Search and Settings */
}
{
  /* <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
<input
  type="text"
  placeholder="Search..."
  style={{
    padding: "0.5rem 1rem",
    borderRadius: "8px",
    border: "1px solid #ccc",
    fontSize: "1rem",
  }}
/>
</div> */
}
