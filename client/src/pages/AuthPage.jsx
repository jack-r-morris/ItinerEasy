import { useState, useEffect } from "react"; // Import useEffect
import { supabase } from "../supabase";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom"; // Import useNavigate

export default function AuthPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate(); // Initialize useNavigate

  // Effect to check session and redirect if already logged in
  useEffect(() => {
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (session) {
          navigate("/homepage"); // Redirect to homepage if a session exists
        }
      }
    );

    // Initial check for session
    supabase.auth.getSession().then(({ data: { session } }) => {
      if (session) {
        navigate("/homepage");
      }
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, [navigate]);

  const handleSignUp = async () => {
    setLoading(true);
    const { error } = await supabase.auth.signUp({ email, password });
    setLoading(false);

    if (error) {
      toast.error(`Signup error: ${error.message}`);
    } else {
      toast.success("Signup successful! Check your email for confirmation.");
    }
  };

  const handleLogin = async () => {
    if (true) {
      toast.success("Demo login successful!");
      navigate("/");
      return;
    }
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        background: "linear-gradient(135deg, #f9f9f9, #e6f4f4)",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        fontFamily: "'Helvetica Neue', sans-serif",
        padding: "2rem",
      }}
    >
      <div
        style={{
          background: "#fff",
          padding: "3rem",
          borderRadius: "2rem",
          boxShadow: "0 20px 50px rgba(0,0,0,0.1)",
          width: "100%",
          maxWidth: "400px",
          textAlign: "center",
        }}
      >
        <h1
          style={{
            marginBottom: "1.5rem",
            fontSize: "2.5rem",
            fontWeight: "600",
          }}
        >
          <span style={{ color: "#ec5e4eff" }}>Itiner</span>
          <span style={{ color: "#4b999eff" }}>Easy</span>
        </h1>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={inputStyle}
        />
        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          style={inputStyle}
        />

        <button
          onClick={handleLogin}
          disabled={loading}
          style={{ ...buttonStyle, backgroundColor: "#4b999eff" }}
        >
          {loading ? "Logging in..." : "Log In"}
        </button>
        <button
          onClick={handleSignUp}
          disabled={loading}
          style={{ ...buttonStyle, backgroundColor: "#ec5e4eff" }}
        >
          {loading ? "Signing up..." : "Sign Up"}
        </button>
      </div>
    </div>
  );
}

// // Styles (unchanged)
// const inputStyle = {
//   width: "90%",
//   padding: "0.75rem 1rem",
//   marginBottom: "1rem",
//   fontSize: "1rem",
//   border: "1px solid "#ddd",
//   borderRadius: "0.75rem",
//   outline: "none",
//   transition: "border-color 0.2s",
// };

// const buttonStyle = {
//   width: "100%",
//   padding: "0.75rem",
//   fontSize: "1rem",
//   fontWeight: "600",
//   color: "#fff",
//   border: "none",
//   borderRadius: "0.75rem",
//   marginBottom: "1rem",
//   cursor: "pointer",
//   transition: "background-color 0.2s, transform 0.2s",
// };

// import { useState } from "react";
// import { supabase } from "../supabase";
// import { toast } from "react-toastify";
// import "react-toastify/dist/ReactToastify.css";

// export default function AuthPage() {
//   const [email, setEmail] = useState("");
//   const [password, setPassword] = useState("");
//   const [loading, setLoading] = useState(false);

//   const handleSignUp = async () => {
//     setLoading(true);
//     const { error } = await supabase.auth.signUp({ email, password });
//     setLoading(false);

//     if (error) {
//       toast.error(`Signup error: ${error.message}`);
//     } else {
//       toast.success("Signup successful! Check your email for confirmation.");
//     }
//   };

//   const handleLogin = async () => {
//     setLoading(true);
//     const { error } = await supabase.auth.signInWithPassword({
//       email,
//       password,
//     });
//     setLoading(false);

//     if (error) {
//       toast.error(`Login error: ${error.message}`);
//     } else {
//       toast.success("Login successful!");
//     }
//   };

//   return (
//     <div
//       style={{
//         minHeight: "100vh",
//         background: "linear-gradient(135deg, #f9f9f9, #e6f4f4)",
//         display: "flex",
//         justifyContent: "center",
//         alignItems: "center",
//         fontFamily: "'Helvetica Neue', sans-serif",
//         padding: "2rem",
//       }}
//     >
//       <div
//         style={{
//           background: "#fff",
//           padding: "3rem",
//           borderRadius: "2rem",
//           boxShadow: "0 20px 50px rgba(0,0,0,0.1)",
//           width: "100%",
//           maxWidth: "400px",
//           textAlign: "center",
//         }}
//       >
//         <h1
//           style={{
//             marginBottom: "1.5rem",
//             fontSize: "2.5rem",
//             fontWeight: "600",
//           }}
//         >
//           <span style={{ color: "#ec5e4eff" }}>Itiner</span>
//           <span style={{ color: "#4b999eff" }}>Easy</span>
//         </h1>

//         <input
//           type="email"
//           placeholder="Email"
//           value={email}
//           onChange={(e) => setEmail(e.target.value)}
//           style={inputStyle}
//         />
//         <input
//           type="password"
//           placeholder="Password"
//           value={password}
//           onChange={(e) => setPassword(e.target.value)}
//           style={inputStyle}
//         />

//         <button
//           onClick={handleLogin}
//           disabled={loading}
//           style={{ ...buttonStyle, backgroundColor: "#4b999eff" }}
//         >
//           {loading ? "Logging in..." : "Log In"}
//         </button>
//         <button
//           onClick={handleSignUp}
//           disabled={loading}
//           style={{ ...buttonStyle, backgroundColor: "#ec5e4eff" }}
//         >
//           {loading ? "Signing up..." : "Sign Up"}
//         </button>
//       </div>
//     </div>
//   );
// }

// Styles
const inputStyle = {
  width: "90%",
  padding: "0.75rem 1rem",
  marginBottom: "1rem",
  fontSize: "1rem",
  border: "1px solid #ddd",
  borderRadius: "0.75rem",
  outline: "none",
  transition: "border-color 0.2s",
};

const buttonStyle = {
  width: "100%",
  padding: "0.75rem",
  fontSize: "1rem",
  fontWeight: "600",
  color: "#fff",
  border: "none",
  borderRadius: "0.75rem",
  marginBottom: "1rem",
  cursor: "pointer",
  transition: "background-color 0.2s, transform 0.2s",
};
