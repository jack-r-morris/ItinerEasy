import { useEffect, useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { supabase } from "./supabase";

import AuthPage from "./pages/AuthPage";
import MyProfile from "./pages/MyProfile";
import Trips from "./pages/Trips";
import InvitePage from "./pages/InvitePage";
import Vacation from "./pages/Vacation";
import GettingStarted from "./pages/GettingStarted";
import Layout from "./pages/Layout";

import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const DEMO_MODE = true;

const DEMO_SESSION = {
  user: {
    id: "portfolio-demo-user",
    email: "morris11@stanford.edu",
  },
};

// Wrapper to protect routes
function PrivateRoute({ session, children }) {
  return session ? children : <Navigate to="/auth" />;
}

function App() {
  const [session, setSession] = useState(DEMO_MODE ? DEMO_SESSION : null);
  const [loading, setLoading] = useState(!DEMO_MODE);

  useEffect(() => {
    if (DEMO_MODE) return;

    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      setLoading(false);
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setLoading(false);
      }
    );

    return () => {
      listener?.subscription.unsubscribe();
    };
  }, []);

  if (loading) return <div>Loading...</div>;

  return (
    <>
      <Routes>
        {/* Public Auth Route */}
        <Route path="/auth" element={<AuthPage />} />

        {/* Private Routes inside persistent layout */}
        <Route
          path="/"
          element={
            <PrivateRoute session={session}>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<GettingStarted />} />
          <Route path="trips" element={<Trips />} />
          <Route path="vacation-picker" element={<Vacation />} />
          <Route path="my-profile" element={<MyProfile />} />
          <Route path="invite/:groupname" element={<InvitePage />} />
        </Route>

        {/* Catch-all: redirect unknown paths */}
        <Route path="*" element={<Navigate to={session ? "/" : "/auth"} />} />
      </Routes>

      <ToastContainer position="top-right" autoClose={3000} />
    </>
  );
}

export default App;
