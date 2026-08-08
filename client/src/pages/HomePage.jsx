import { useNavigate } from "react-router-dom";

export default function HomePage() {
  const navigate = useNavigate();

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
        <div style={{ display: "flex", gap: "2rem" }}>
          <button onClick={() => navigate("/")}>Getting Started</button>
          <button onClick={() => navigate("/trips")}>My Trips</button>
          <button onClick={() => navigate("/vacation-picker")}>
            Vacation Picker
          </button>
          <button onClick={() => navigate("/my-profile")}>Profile</button>
        </div>

        {/* Right: Search and Settings */}
        <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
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
        </div>
      </div>

      {/* Main Content: Getting Started only */}
      <div style={{ flexGrow: 1, overflowY: "auto", padding: "2rem" }}>
        <h1>Welcome to ItinerEasy!</h1>
        <p>This is your getting started page. Use the top nav to explore.</p>
        {/* Or import and render your actual <GettingStarted /> component here */}
      </div>
    </div>
  );
}
