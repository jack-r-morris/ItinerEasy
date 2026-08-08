import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { supabase } from "../supabase";

export default function InvitePage() {
  const { groupname } = useParams();
  const navigate = useNavigate();
  const [message, setMessage] = useState("Joining...");

  useEffect(() => {
    async function joinGroup() {
      // Fetch current user
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setMessage("You must log in first!");
        return;
      }

      // Fetch the trip
      const { data: trips, error } = await supabase
        .from("trips")
        .select("*")
        .ilike("link", `%/invite/${groupname}`); // case insensitive match

      if (error || !trips || trips.length === 0) {
        setMessage("Trip not found.");
        return;
      }

      const trip = trips[0];

      // Check if user already in members
      if (trip.members.includes(user.email)) {
        setMessage("You are already a member!");
        setTimeout(() => navigate("/trips"), 1500);
        return;
      }

      // Add user to members
      const updatedMembers = [...trip.members, user.email];
      const { error: updateError } = await supabase
        .from("trips")
        .update({ members: updatedMembers })
        .eq("id", trip.id);

      if (updateError) {
        setMessage("Failed to join. Please try again.");
      } else {
        setMessage("✅ Successfully joined! Redirecting...");
        setTimeout(() => navigate("/trips"), 1500);
      }
    }

    joinGroup();
  }, [groupname, navigate]);

  return (
    <div style={{ padding: "3rem", textAlign: "center", fontSize: "1.5rem" }}>
      {message}
    </div>
  );
}
