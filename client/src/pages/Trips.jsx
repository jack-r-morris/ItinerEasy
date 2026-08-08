import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { MapPin, Calendar, Users, Eye, Trash2 } from "lucide-react";

const defaultImage = "/images/cocoa.png";

export default function Trips() {
  const [showModal, setShowModal] = useState(false);
  const [groupName, setGroupName] = useState("");
  const [trips, setTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [editingDestination, setEditingDestination] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [toast, setToast] = useState(null);
  const [tripToDelete, setTripToDelete] = useState(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingActivity, setEditingActivity] = useState(null);
  const [newActivityText, setNewActivityText] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [loadingTrips, setLoadingTrips] = useState(true);
  const [tempDestination, setTempDestination] = useState("");
  const [userId, setUserId] = useState(null);
  const [searchQuery, setSearchQuery] = useState("");
  const getMostCommonDestination = (trips) => {
    const counts = {};
    trips.forEach((trip) => {
      const dest = trip.location || "Unknown";
      counts[dest] = (counts[dest] || 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  };

  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    fetchUser();
  }, []);

  // flight addition
  const [tripFlights, setTripFlights] = useState(null);
  console.log("tripFlights:", tripFlights);

  useEffect(() => {
    if (!selectedTrip?.id) return;

    const fetchFlights = async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("flights")
        .eq("id", selectedTrip.id)
        .single();

      if (error) {
        console.error("Failed to load flights:", error.message);
      } else {
        setTripFlights(data.flights || null);
      }
    };

    fetchFlights();
  }, [selectedTrip?.id]);

  // Hotel addition
  const [tripHotels, setTripHotels] = useState([]);

  useEffect(() => {
    if (!selectedTrip?.id) return;

    const fetchHotels = async () => {
      const { data, error } = await supabase
        .from("trips")
        .select("hotels")
        .eq("id", selectedTrip.id)
        .single();

      if (error) {
        console.error("Failed to load hotels:", error.message);
      } else {
        setTripHotels(data.hotels || []);
      }
    };

    fetchHotels();
  }, [selectedTrip?.id]);


  console.log("Trips.jsx loaded ✅");

  // Function to handle deleting a vacation spot
  const handleDeleteVacationSpot = async (index) => {
    const updatedSpots = [...selectedTrip.vacation_spots];
    updatedSpots.splice(index, 1);
    
    // Update local state immediately
    const updatedTrip = { ...selectedTrip, vacation_spots: updatedSpots };
    setSelectedTrip(updatedTrip);
    
    // Then update in database
    await handleUpdate("vacation_spots", updatedSpots);
  };

  const fetchTrips = async () => {
    setLoadingTrips(true);

    try {
      // Get current user
      const {
        data: { user },
        error: authError,
      } = await supabase.auth.getUser();

      if (authError || !user) {
        console.error("User not authenticated:", authError?.message);
        setTrips([]);
        return;
      }

      // Fetch trips where the user is a member
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .contains("members_id", [user.id]);
      if (error) {
        throw error;
      }

      setTrips(data || []);
    } catch (error) {
      console.error("Error fetching trips:", error.message);
      showToast("Failed to load trips", "error");

      setTrips([]);
    } finally {
      setLoadingTrips(false);
    }
  };

  const fixItinerary = (trip) => {
    if (!trip.itinerary || !Array.isArray(trip.itinerary)) {
      trip.itinerary = [];
    } else {
      trip.itinerary = trip.itinerary.map((day) => {
        if (typeof day === "string") {
          return { day, activities: [] }; // convert string days to object
        }
        return day;
      });
    }
    return trip;
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const saveTripToSupabase = async (trip) => {
    const { error } = await supabase.from("trips").insert([trip]);
    if (error) console.error("Error saving trip:", error.message);
  };

  const updateTripInSupabase = async (id, updates) => {
    console.log("Attempting update:", updates);
    const { data, error } = await supabase
      .from("trips")
      .update(updates)
      .eq("id", id)
      .select();

    if (error) console.error("Error updating trip:", error.message);
    else console.log("Update success:", data);
  };

  const uploadImageToSupabase = async (file, pathPrefix = "trip-banners") => {
    if (file.size > 5 * 1024 * 1024) {
      showToast("File is too large (max 5MB)", "error");
      return null;
    }

    setUploading(true);

    const fileExt = file.name.split(".").pop();
    const fileName = `${pathPrefix}/${Date.now()}-${Math.random()}.${fileExt}`;
    const { data, error } = await supabase.storage
      .from("trip-assets")
      .upload(fileName, file, { upsert: true });

    setUploading(false);

    if (error) {
      console.error("Upload error:", error.message);
      showToast("Image upload failed", "error");
      return null;
    }

    const { publicUrl } = supabase.storage
      .from("trip-assets")
      .getPublicUrl(fileName).data;
    showToast("Image uploaded successfully!", "success");
    return publicUrl;
  };

  const showToast = (message, type) => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const handleSave = async () => {
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      console.error("Error fetching user or user not logged in:", error);
      showToast("Please log in first.", "error");
      return;
    }
    if (groupName.trim() !== "") {
      const newTrip = {
        name: groupName,
        link: `https://itinereasy.com/invite/${groupName
          .toLowerCase()
          .replaceAll(" ", "-")}`,
        destination: "Narnia",
        vacation_spots: null,
        start_date: null,
        end_date: null,
        members_id: [user.id],
        itinerary: [{ day: "Day 1", activities: [] }],
        moodboard: [],
        image: defaultImage,
      };
      await saveTripToSupabase(newTrip);
      await fetchTrips();
      setGroupName("");
      setShowModal(false);
      setSelectedTrip(null);
      showToast("Trip created!", "success");
    }
  };

  const handleDeleteTrip = async () => {
    if (!tripToDelete) return;

    const { error } = await supabase
      .from("trips")
      .delete()
      .eq("id", tripToDelete.id);

    if (error) {
      console.error("Error deleting trip:", error.message);
      showToast("Error deleting trip", "error");
    } else {
      showToast("Trip deleted successfully!", "success");
      await fetchTrips();
      setSelectedTrip(null);
    }

    setShowDeleteModal(false);
    setTripToDelete(null);
  };

  const handleVote = async (index) => {
    if (!userId) {
      showToast("You must be logged in to vote", "error");
      return;
    }

    const updatedSpots = [...selectedTrip.vacation_spots];
    const spot = updatedSpots[index];

    if (!Array.isArray(spot.voters)) {
      spot.voters = [];
    }

    const hasVoted = spot.voters.includes(userId);

    if (hasVoted) {
      // Remove vote
      spot.voters = spot.voters.filter((voterId) => voterId !== userId);
      showToast(`Removed vote for ${spot.name}`, "info");
    } else {
      // Add vote
      spot.voters.push(userId);
      showToast(`Voted for ${spot.name}!`, "success");
    }

    // Update local state immediately
    const updatedTrip = { ...selectedTrip, vacation_spots: updatedSpots };
    setSelectedTrip(updatedTrip);

    // Then update in database
    await handleUpdate("vacation_spots", updatedSpots);
  };

  const generateItineraryActivities = async () => {
    setIsGenerating(true);

    if (
      !selectedTrip ||
      !selectedTrip.destination ||
      !selectedTrip.itinerary ||
      !selectedTrip.members_id
    ) {
      showToast("Trip information incomplete", "error");
      return;
    }

    const days = selectedTrip.itinerary.length;
    const destination = selectedTrip.destination;

    try {
      const { data: preferencesData, error } = await supabase
        .from("profiles")
        .select("id, preferences")
        .in("id", selectedTrip.members_id);

      if (error || !preferencesData) {
        throw new Error("Failed to fetch member preferences.");
      }

      const preferences = preferencesData
        .map((p) => p.preferences)
        .filter(Boolean);

      const response = await fetch("/api/itinerary-activities", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ destination, days, preferences }),
      });

      const data = await response.json();

      if (response.ok && Array.isArray(data.activities)) {
        const updatedItinerary = selectedTrip.itinerary.map((day, index) => ({
          ...day,
          activities: [{
            text: data.activities[index].activity,
            price: data.activities[index].price,
            priceNote: data.activities[index].priceNote
          }],
        }));

        // Update local state immediately
        const updatedTrip = { ...selectedTrip, itinerary: updatedItinerary };
        setSelectedTrip(updatedTrip);

        // Then update in database
        await updateTripInSupabase(selectedTrip.id, {
          itinerary: updatedItinerary,
        });

        showToast("Itinerary activities generated!", "success");
      } else {
        showToast("Failed to get activities", "error");
      }
    } catch (err) {
      console.error("Itinerary generation failed:", err);
      showToast("Server error", "error");
    } finally {
      setIsGenerating(false);
    }
  };

  const handleUpdate = async (field, value) => {
    if (!selectedTrip) return;

    const updatedTrip = { ...selectedTrip, [field]: value };

    if (field === "start_date" || field === "end_date") {
      const start = new Date(updatedTrip.start_date);
      const end = new Date(updatedTrip.end_date);
      if (!isNaN(start) && !isNaN(end) && end >= start) {
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        updatedTrip.itinerary = Array.from({ length: days }, (_, i) => ({
          day: `Day ${i + 1}`,
          activities: [],
        }));
      }
    }

    console.log("Updating trip:", updatedTrip);

    const { data, error } = await supabase
      .from("trips")
      .update({
        name: updatedTrip.name,
        link: updatedTrip.link,
        destination: updatedTrip.destination,
        vacation_spots: updatedTrip.vacation_spots,
        start_date: updatedTrip.start_date,
        end_date: updatedTrip.end_date,
        members: updatedTrip.members,
        itinerary: updatedTrip.itinerary,
        moodboard: updatedTrip.moodboard,
        image: updatedTrip.image,
      })
      .eq("id", updatedTrip.id)
      .select();

    if (error) {
      console.error("Error updating trip:", error.message);
      showToast("Error saving changes", "error");
    } else {
      console.log("Trip update success:", data);
      // Update local state directly
      setSelectedTrip(data[0]);
      // Update the trips array with the new data
      setTrips(prevTrips => 
        prevTrips.map(trip => 
          trip.id === data[0].id ? data[0] : trip
        )
      );
      showToast("Trip updated successfully!", "success");
    }
  };

  const joinTripByInvite = async (groupName) => {
    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (!user || userError) {
      alert("You must be logged in to join a trip!");
      return;
    }

    const { data: trips, error } = await supabase
      .from("trips")
      .select("*")
      .eq("link", `https://itinereasy.com/invite/${groupName}`);

    if (error || !trips || trips.length === 0) {
      alert("Invalid invite link.");
      return;
    }

    const trip = trips[0];

    if (trip.members_id?.includes(user.id)) {
      alert("You're already a member of this trip.");
      return;
    }

    const updatedMembersId = [...(trip.members_id || []), user.id];

    const { error: updateError } = await supabase
      .from("trips")
      .update({ members_id: updatedMembersId })
      .eq("id", trip.id);

    if (updateError) {
      alert("Failed to join trip.");
      console.error(updateError);
    } else {
      alert("Successfully joined the trip!");
    }
  };

  const handleImageReplace = async (file) => {
    const uploadedUrl = await uploadImageToSupabase(file);
    if (uploadedUrl) {
      await handleUpdate("image", uploadedUrl);
    }
  };

  const handleImageClick = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = async (e) => {
      const file = e.target.files[0];
      if (file) await handleImageReplace(file);
    };
    input.click();
  };

  const Moodboard = ({ tripId }) => {
    const [images, setImages] = useState([
      { id: 1, src: "/images/cocoa.png" },
      { id: 2, src: "/images/friends.png" },
      { id: 3, src: "/images/sunset.png" },
      { id: 4, src: "/images/laptop.png" },
      { id: 5, src: "/images/sunset.png" },
      { id: 6, src: "/images/flower.png" },
      { id: 7, src: "/images/seashells.png" },
      { id: 8, src: "/images/ocean.png" },
    ]);

    useEffect(() => {
      if (
        selectedTrip &&
        selectedTrip.moodboard &&
        selectedTrip.id === tripId
      ) {
        setImages(
          selectedTrip.moodboard.length > 0 ? selectedTrip.moodboard : images
        );
      }
    }, [selectedTrip, tripId]);

    const handleImageReplaceMoodboard = async (id, file) => {
      const uploadedUrl = await uploadImageToSupabase(file, "moodboards");
      if (uploadedUrl) {
        const updatedImages = images.map((img) =>
          img.id === id ? { ...img, src: uploadedUrl } : img
        );
        setImages(updatedImages);

        if (selectedTrip) {
          await updateTripInSupabase(selectedTrip.id, {
            moodboard: updatedImages,
          });
          await fetchTrips();
        }
      }
    };

    const handleClick = (id) => {
      const input = document.createElement("input");
      input.type = "file";
      input.accept = "image/*";
      input.onchange = async (e) => {
        const file = e.target.files[0];
        if (file) await handleImageReplaceMoodboard(id, file);
      };
      input.click();
    };

    return (
      <div style={{ padding: "2rem 0" }}>
        <p style={{
            textAlign: "center",
          color: "#666",
          fontSize: "0.9rem",
          marginBottom: "1.5rem",
          fontStyle: "italic"
        }}>
          Click on any image to replace it
        </p>
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(3, 1fr)",
            gap: "1rem",
            maxWidth: "700px",
            margin: "0 auto",
          }}
        >
          {[...Array(9)].map((_, i) => {
            if (i === 4) {
              return (
                <div
                  key="travel-text"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontFamily: "'Pacifico', cursive",
                    fontSize: "2rem",
                    color: "#4b999e",
                    background: "#f0f0f0",
                    borderRadius: "0.75rem",
                    boxShadow: "0 2px 10px rgba(0,0,0,0.06)",
                    height: "160px",
                  }}
                >
                  Travel ✈️
                </div>
              );
            }

            const img = images[i > 4 ? i - 1 : i];
            return (
              <img
                key={img.id}
                src={img.src}
                alt="Moodboard item"
                onClick={() => handleClick(img.id)}
                style={{
                  width: "100%",
                  height: "160px",
                  objectFit: "cover",
                  borderRadius: "0.75rem",
                  boxShadow: "0 2px 10px rgba(0,0,0,0.08)",
                  cursor: "pointer",
                  transition: "transform 0.2s ease",
                }}
                onMouseOver={(e) =>
                  (e.currentTarget.style.transform = "scale(1.03)")
                }
                onMouseOut={(e) =>
                  (e.currentTarget.style.transform = "scale(1)")
                }
              />
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div style={containerStyle}>
      {toast && (
        <div
          style={{
            position: "fixed",
            top: "1rem",
            right: "1rem",
            backgroundColor: toast.type === "success" ? "#4caf50" : "#f44336",
            color: "#fff",
            padding: "0.75rem 1.5rem",
            borderRadius: "0.5rem",
            zIndex: 10000,
            fontWeight: "bold",
          }}
        >
          {toast.message}
        </div>
      )}
      {loadingTrips ? (
        <div style={placeholderStyle}>
          <p style={{ color: "#777" }}>Loading trips...</p>
        </div>
      ) : selectedTrip ? (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2rem",
            padding: "2rem",
            backgroundColor: "#fff",
            borderRadius: "1rem",
            boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
            height: "100%",
            overflow: "hidden",
          }}
        >
          {/* Header Section */}
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "1.5rem",
            backgroundColor: "#f8f9fa",
            borderRadius: "0.75rem",
            borderBottom: "2px solid #e0e0e0",
          }}>
            <div style={{ flex: 1 }}>
              <h1 style={{ 
                fontSize: "2rem", 
                color: "#4b999e", 
                margin: 0,
                marginBottom: "0.5rem" 
              }}>
                {selectedTrip.name}
              </h1>
              <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <Users size={20} color="#666" />
                  <span style={{ color: "#666" }}>
                    {selectedTrip.members_id?.length || 0} Members
                  </span>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                  <MapPin size={20} color="#666" />
                  <span style={{ color: "#666" }}>
                    {selectedTrip.destination || "No destination set"}
                  </span>
                </div>
                <div style={{ 
                  display: "flex", 
                  alignItems: "center", 
                  gap: "0.5rem",
                  backgroundColor: "#f8f9fa",
                  padding: "0.5rem 1rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #e0e0e0",
                }}>
                  <span style={{ color: "#666", fontSize: "0.9rem" }}>Invite Link:</span>
                  <input
                    type="text"
                    value={selectedTrip.link || ""}
                    readOnly
                    style={{
                      border: "none",
                      backgroundColor: "transparent",
                      color: "#4b999e",
                      fontSize: "0.9rem",
                      width: "200px",
                      cursor: "text",
                    }}
                  />
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(selectedTrip.link);
                      showToast("Invite link copied to clipboard!", "success");
                    }}
                    style={{
                      backgroundColor: "transparent",
                      border: "none",
                      color: "#4b999e",
                      cursor: "pointer",
                      padding: "0.25rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.25rem",
                      fontSize: "0.9rem",
                    }}
                  >
                    Copy
                  </button>
                </div>
              </div>
            </div>
            <button
              onClick={() => setSelectedTrip(null)}
              style={{
                backgroundColor: "transparent",
                color: "#666",
                padding: "0.5rem 1rem",
                border: "1px solid #e0e0e0",
                borderRadius: "0.5rem",
                cursor: "pointer",
                fontSize: "0.9rem",
                fontWeight: "500",
                display: "flex",
                alignItems: "center",
                gap: "0.5rem",
                transition: "all 0.2s ease",
              }}
            >
              Back to Trips
            </button>
          </div>

          {/* Main Content */}
          <div style={{
            display: "flex",
            gap: "2rem",
            flex: 1,
            overflow: "hidden",
            height: "calc(100vh - 250px)",
          }}>
            {/* Left Column */}
            <div style={{
              flex: 2,
              display: "flex",
              flexDirection: "column",
              gap: "2rem",
              overflowY: "auto",
              paddingRight: "1rem",
              height: "100%",
            }}>
              {/* Current Destination Section */}
              <div style={{
                backgroundColor: "#FFF5F2",
                borderRadius: "0.75rem",
                padding: "1.5rem",
                border: "1px solid #e0e0e0",
              }}>
                <h2 style={{ color: "#ec5e4e", marginBottom: "1rem" }}>Current Destination</h2>
                <div style={{ 
                  display: "flex", 
                  flexDirection: "column",
                  alignItems: "center", 
                  gap: "0.5rem", 
                  marginBottom: "1.5rem",
                  padding: "1.25rem",
                  backgroundColor: "#fff",
                  borderRadius: "0.75rem",
                  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                }}>
                  <MapPin size={32} color="#4b999e" />
                  <input
                    type="text"
                    value={selectedTrip.destination || ""}
                    onChange={(e) => handleUpdate("destination", e.target.value)}
                    style={{
                      fontSize: "1.5rem",
                      color: "#333",
                      fontWeight: "500",
                      border: "none",
                      backgroundColor: "transparent",
                      textAlign: "center",
                      width: "100%",
                      maxWidth: "400px",
                      padding: "0.25rem",
                      outline: "none",
                      cursor: "text",
                    }}
                    placeholder="Enter destination"
                  />
                  <span style={{
                    fontSize: "0.85rem",
                    color: "#666",
                    opacity: 0.7,
                  }}>
                    Click to edit
                  </span>
                </div>

                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  gap: "1rem",
                  marginBottom: "1.5rem",
                  padding: "1.25rem",
                  backgroundColor: "#fff",
                  borderRadius: "0.75rem",
                }}>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem",
                    color: "#4b999e",
                    fontSize: "1.1rem",
                    fontWeight: "500",
                  }}>
                    <Calendar size={24} />
                    <span>Trip Dates</span>
                  </div>
                  <div style={{
                    display: "flex",
                    alignItems: "center",
                    gap: "1rem",
                  }}>
                    <div style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}>
                      <label style={{
                        fontSize: "0.85rem",
                        color: "#666",
                      }}>
                        Start
                      </label>
                      <input
                        type="date"
                        value={selectedTrip.start_date || ""}
                        onChange={(e) => handleUpdate("start_date", e.target.value)}
                        style={{
                          padding: "0.5rem",
                          fontSize: "0.9rem",
                          borderRadius: "0.5rem",
                          border: "1px solid #e0e0e0",
                          backgroundColor: "#fff",
                          width: "150px",
                          textAlign: "center",
                        }}
                      />
                    </div>
                    <div style={{
                      color: "#666",
                      fontSize: "1.2rem",
                      fontWeight: "300",
                    }}>
                      →
                    </div>
                    <div style={{
                      display: "flex",
                      flexDirection: "column",
                      alignItems: "center",
                      gap: "0.5rem",
                    }}>
                      <label style={{
                        fontSize: "0.85rem",
                        color: "#666",
                      }}>
                        End
                      </label>
                      <input
                        type="date"
                        value={selectedTrip.end_date || ""}
                        onChange={(e) => handleUpdate("end_date", e.target.value)}
                        style={{
                          padding: "0.5rem",
                          fontSize: "0.9rem",
                          borderRadius: "0.5rem",
                          border: "1px solid #e0e0e0",
                          backgroundColor: "#fff",
                          width: "150px",
                          textAlign: "center",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Vote on Next Trip Section */}
              <div style={{
                backgroundColor: "rgba(75, 153, 158, 0.08)",
                borderRadius: "0.75rem",
                padding: "1.5rem",
                border: "1px solid #e0e0e0",
                boxShadow: "0 4px 12px rgba(0,0,0,0.05)",
              }}>
                <h2 style={{ color: "#4b999e", marginBottom: "1rem" }}>Vote on Next Trip</h2>

                {/* Most Voted Destination Section */}
                <div style={{ marginBottom: "2rem" }}>
                  <h3 style={{ marginBottom: "1rem", color: "#4b999e" }}>Most Voted Destination</h3>
                  {selectedTrip.vacation_spots && selectedTrip.vacation_spots.length > 0 ? (
                    (() => {
                      const spots = [...selectedTrip.vacation_spots];
                      const maxVotes = Math.max(...spots.map(spot => spot.voters?.length || 0));
                      
                      // Only show most voted if there are actual votes
                      if (maxVotes > 0) {
                        const mostVotedSpots = spots.filter(spot => (spot.voters?.length || 0) === maxVotes);
                        return (
                          <div style={{
                            backgroundColor: "#fff",
                            borderRadius: "0.75rem",
                            padding: "1.25rem",
                            border: "1px solid #e0e0e0",
                          }}>
                            {mostVotedSpots.map((spot, index) => (
                              <div key={index} style={{
                                display: "flex",
                                justifyContent: "space-between",
                                alignItems: "center",
                                padding: "1rem",
                                backgroundColor: "#f8f9fa",
                                borderRadius: "0.5rem",
                                marginBottom: index < mostVotedSpots.length - 1 ? "0.75rem" : 0,
                              }}>
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                  <span style={{ fontSize: "1.1rem", fontWeight: "600", color: "#333" }}>{spot.name}</span>
                                  <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.9rem", color: "#666" }}>
                                    <span>Added by: {spot.addedBy || "Unknown"}</span>
                                    <span>•</span>
                                    <span style={{ fontWeight: "500" }}>{spot.voters?.length || 0} votes</span>
                                  </div>
                                </div>
                                <button
                                  onClick={() => handleUpdate("destination", spot.name)}
                                  style={{
                                    backgroundColor: "#4b999e",
                                    color: "#fff",
                                    border: "none",
                                    padding: "0.5rem 1.25rem",
                                    borderRadius: "0.5rem",
                                    cursor: "pointer",
                                    fontSize: "0.95rem",
                                    fontWeight: "600",
                                    display: "flex",
                                    alignItems: "center",
                                    gap: "0.5rem",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  Set as Current
                                </button>
                              </div>
                            ))}
                          </div>
                        );
                      } else {
                        return (
                          <div style={{
                            padding: "1rem",
                            backgroundColor: "#fff",
                            borderRadius: "0.5rem",
                            border: "1px solid #e0e0e0",
                            textAlign: "center",
                            color: "#666",
                          }}>
                            No votes yet. Be the first to vote!
                          </div>
                        );
                      }
                    })()
                  ) : (
                    <div style={{
                      padding: "1rem",
                      backgroundColor: "#fff",
                      borderRadius: "0.5rem",
                      border: "1px solid #e0e0e0",
                      textAlign: "center",
                      color: "#666",
                    }}>
                      Add destinations to start voting
                    </div>
                  )}
                </div>

                {selectedTrip.vacation_spots && selectedTrip.vacation_spots.length > 0 && (
                  <div>
                    <h3 style={{ marginBottom: "1rem", color: "#4b999e" }}>Selected Destinations</h3>
                    <ul style={{ listStyle: "none", padding: 0 }}>
                      {selectedTrip.vacation_spots.map((spot, index) => {
                        const hasVoted = spot.voters?.includes(userId);
                        const voteCount = spot.voters?.length || 0;
                        return (
                          <li
                            key={index}
                            style={{
                              display: "flex",
                              justifyContent: "space-between",
                              alignItems: "center",
                              padding: "1rem",
                              backgroundColor: "#fff",
                              borderRadius: "0.5rem",
                              marginBottom: "0.75rem",
                              boxShadow: "0 2px 6px rgba(0,0,0,0.04)",
                            }}
                          >
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                              <span style={{ fontSize: "1.1rem", fontWeight: "600", color: "#333" }}>{spot.name}</span>
                              <div style={{ display: "flex", gap: "0.5rem", fontSize: "0.9rem", color: "#666" }}>
                                <span>Added by: {spot.addedBy || "Unknown"}</span>
                                <span>•</span>
                                <span style={{ fontWeight: "500" }}>{voteCount} {voteCount === 1 ? 'vote' : 'votes'}</span>
                              </div>
                            </div>
                            <div style={{ display: "flex", gap: "0.75rem" }}>
                              <button
                                onClick={() => handleVote(index)}
                                style={{
                                  backgroundColor: hasVoted ? "#4b999e" : "transparent",
                                  color: hasVoted ? "#fff" : "#4b999e",
                                  border: "1px solid #4b999e",
                                  padding: "0.5rem 1.25rem",
                                  borderRadius: "0.5rem",
                                  cursor: "pointer",
                                  fontSize: "0.95rem",
                                  fontWeight: "600",
                                  display: "flex",
                                  alignItems: "center",
                                  gap: "0.5rem",
                                  transition: "all 0.2s ease",
                                  boxShadow: hasVoted ? "0 2px 4px rgba(75, 153, 158, 0.2)" : "none",
                                }}
                              >
                                {hasVoted ? (
                                  <>
                                    <span style={{ fontSize: "1.1rem" }}>✓</span>
                                    Voted
                                  </>
                                ) : (
                                  <>
                                    <span style={{ fontSize: "1.1rem" }}>+</span>
                                    Vote
                                  </>
                                )}
                              </button>
                              <button
                                onClick={() => handleDeleteVacationSpot(index)}
                                style={{
                                  backgroundColor: "transparent",
                                  color: "#666",
                                  border: "1px solid #e0e0e0",
                                  padding: "0.5rem 1.25rem",
                                  borderRadius: "0.5rem",
                                  cursor: "pointer",
                                  fontSize: "0.95rem",
                                  fontWeight: "600",
                                  display: "flex",
                                  alignItems: "center",
                                  transition: "all 0.2s ease",
                                }}
                              >
                                Delete
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                <div style={{ display: "flex", gap: "1rem", marginTop: "1.5rem" }}>
                  <input
                    type="text"
                    value={tempDestination}
                    onChange={(e) => setTempDestination(e.target.value)}
                    placeholder="Enter destination"
                    style={{
                      flex: 1,
                      padding: "0.85rem",
                      borderRadius: "0.5rem",
                      border: "1px solid #e0e0e0",
                      fontSize: "1rem",
                      boxShadow: "0 2px 4px rgba(0,0,0,0.02)",
                    }}
                  />
                  <button
                    onClick={() => {
                      if (tempDestination.trim()) {
                        const newSpot = {
                          name: tempDestination.trim(),
                          voters: [],
                        };
                        const updatedSpots = [...(selectedTrip.vacation_spots || []), newSpot];
                        handleUpdate("vacation_spots", updatedSpots);
                        setTempDestination("");
                      }
                    }}
                    style={{
                      backgroundColor: "#4b999e",
                      color: "#fff",
                      padding: "0.85rem 1.75rem",
                      border: "none",
                      borderRadius: "0.5rem",
                      cursor: "pointer",
                      fontSize: "1rem",
                      fontWeight: "600",
                      boxShadow: "0 2px 4px rgba(75, 153, 158, 0.2)",
                      transition: "all 0.2s ease",
                    }}
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Mood Board Section */}
              <div style={{
                backgroundColor: "#fff",
                borderRadius: "0.75rem",
                padding: "1.5rem",
                border: "1px solid #e0e0e0",
              }}>
                <h2 style={{ color: "#ec5e4e", marginBottom: "1rem" }}>Mood Board</h2>
                <Moodboard tripId={selectedTrip.id} />
              </div>
            </div>

            {/* Right Column - Itinerary and Budget */}
            <div style={{
              flex: 1,
              display: "flex",
              flexDirection: "column",
              height: "100%",
              gap: "2rem",
            }}>
              {/* Itinerary Section */}
              <div style={{
                backgroundColor: "rgba(75, 153, 158, 0.08)",
                borderRadius: "0.75rem",
                padding: "1.5rem",
                border: "1px solid #e0e0e0",
                flex: 1,
                display: "flex",
                flexDirection: "column",
              }}>
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: "1rem",
                  flexShrink: 0,
                }}>
                  <h2 style={{ color: "#4b999e", margin: 0 }}>Itinerary</h2>
                  <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: "0.5rem" }}>
                    <button
                      onClick={generateItineraryActivities}
                      disabled={isGenerating}
                      style={{
                        backgroundColor: isGenerating ? "#ccc" : "transparent",
                        color: isGenerating ? "#fff" : "#ec5e4e",
                        padding: "0.4rem 0.8rem",
                        border: "1px solid #ec5e4e",
                        borderRadius: "0.5rem",
                        cursor: isGenerating ? "not-allowed" : "pointer",
                        fontSize: "0.9rem",
                        opacity: isGenerating ? 0.6 : 1,
                      }}
                    >
                      {isGenerating ? "Generating..." : "Auto-Fill"}
                    </button>
                    <span style={{ 
                      fontSize: "0.75rem", 
                      color: "#666",
                      fontStyle: "italic",
                      textAlign: "right",
                      maxWidth: "300px"
                    }}>
                      Price estimates are approximate and may vary
                    </span>
                  </div>
                </div>

                <div style={{
                  display: "flex",
                  flexDirection: "column",
                  gap: "1rem",
                  overflowY: "auto",
                  flex: 1,
                  paddingRight: "0.5rem",
                  maxHeight: "1000px",
                  borderRadius: "0.5rem",
                  padding: "1rem",
                  border: "1px solid #e0e0e0",
                  backgroundColor: "#fff",
                }}>
                  {(selectedTrip.itinerary || [])
                    .filter((d) => typeof d === "object" && d.day)
                    .map((dayItem, dayIdx) => {
                      const startDate = new Date(selectedTrip.start_date);
                      const currentDate = new Date(startDate);
                      currentDate.setDate(startDate.getDate() + dayIdx);
                      const formattedDate = currentDate.toLocaleDateString('en-US', { 
                        month: 'short', 
                        day: 'numeric' 
                      });
                      
                      return (
                        <div
                          key={dayIdx}
                          style={{
                            backgroundColor: "#fff",
                            borderRadius: "0.75rem",
                            padding: "1.25rem",
                            border: "1px solid #e0e0e0",
                          }}
                        >
                          <strong style={{
                            fontSize: "1.2rem",
                            color: "#4b999e",
                            marginBottom: "0.75rem",
                            display: "block",
                          }}>
                            {dayItem.day} - {formattedDate}
                          </strong>
                          <ul style={{ 
                            margin: 0, 
                            paddingLeft: 0,
                            listStyle: "none",
                            marginBottom: "1rem"
                          }}>
                            {(dayItem.activities || []).map((activity, activityIdx) => (
                              <li
                                key={activityIdx}
                                style={{
                                  marginBottom: "0.5rem",
                                  padding: "0.5rem",
                                  backgroundColor: "#fff",
                                  borderRadius: "0.5rem",
                                  border: "1px solid #e0e0e0",
                                  display: "flex",
                                  justifyContent: "space-between",
                                  alignItems: "center",
                                }}
                              >
                                <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                  <span>{typeof activity === 'string' ? activity : activity.text}</span>
                                  {typeof activity !== 'string' && activity.price && (
                                    <div style={{ 
                                      fontSize: "0.85rem", 
                                      color: "#666",
                                    }}>
                                      <span style={{ fontWeight: "500" }}>
                                        Estimated cost: ${activity.price} USD
                                      </span>
                                      {activity.priceNote && (
                                        <span style={{ 
                                          display: "block",
                                          fontSize: "0.75rem",
                                          fontStyle: "italic",
                                          marginTop: "0.25rem"
                                        }}>
                                          {activity.priceNote}
                                        </span>
                                      )}
                                    </div>
                                  )}
                                </div>
                                <button
                                  onClick={() => {
                                    const updatedItinerary = [...selectedTrip.itinerary];
                                    updatedItinerary[dayIdx].activities =
                                      updatedItinerary[dayIdx].activities.filter((_, idx) => idx !== activityIdx);
                                    handleUpdate("itinerary", updatedItinerary);
                                  }}
                                  style={{
                                    backgroundColor: "transparent",
                                    color: "#666",
                                    border: "1px solid #e0e0e0",
                                    padding: "0.4rem 0.8rem",
                                    borderRadius: "0.5rem",
                                    cursor: "pointer",
                                    fontSize: "0.9rem",
                                    fontWeight: "500",
                                    display: "flex",
                                    alignItems: "center",
                                    transition: "all 0.2s ease",
                                  }}
                                >
                                  Delete
                                </button>
                              </li>
                            ))}
                          </ul>
                          <div style={{ 
                            display: "flex",
                            gap: "0.75rem",
                            backgroundColor: "#f0f0f0",
                            padding: "0.75rem",
                            borderRadius: "0.5rem",
                            border: "1px dashed #ccc",
                            marginTop: "0.5rem",
                            fontSize: "0.9rem"
                          }}>
                            <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                <label style={{ 
                                  fontSize: "0.8rem", 
                                  color: "#666",
                                  fontWeight: "500"
                                }}>
                                  Add Activity
                                </label>
                                <input
                                  type="text"
                                  placeholder="Enter activity description"
                                  style={{
                                    width: "100%",
                                    padding: "0.5rem",
                                    borderRadius: "0.4rem",
                                    border: "1px solid #e0e0e0",
                                    fontSize: "0.9rem",
                                    backgroundColor: "#fff",
                                  }}
                                  onKeyPress={(e) => {
                                    if (e.key === 'Enter' && e.target.value.trim()) {
                                      const priceInput = e.target.parentElement.nextSibling.querySelector('input');
                                      const price = priceInput.value.trim();
                                      const updatedItinerary = [...selectedTrip.itinerary];
                                      updatedItinerary[dayIdx].activities = [
                                        ...(updatedItinerary[dayIdx].activities || []),
                                        {
                                          text: e.target.value.trim(),
                                          price: price || null,
                                          priceNote: "User added estimate"
                                        }
                                      ];
                                      handleUpdate("itinerary", updatedItinerary);
                                      e.target.value = '';
                                      priceInput.value = '';
                                    }
                                  }}
                                />
                              </div>
                              <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                                <label style={{ 
                                  fontSize: "0.8rem", 
                                  color: "#666",
                                  fontWeight: "500"
                                }}>
                                  Estimated Cost
                                </label>
                                <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                                  <span style={{ 
                                    color: "#666",
                                    fontSize: "0.9rem",
                                    fontWeight: "500"
                                  }}>$</span>
                                  <input
                                    type="number"
                                    placeholder="0"
                                    style={{
                                      width: "100%",
                                      padding: "0.5rem",
                                      borderRadius: "0.4rem",
                                      border: "1px solid #e0e0e0",
                                      fontSize: "0.9rem",
                                      backgroundColor: "#fff",
                                    }}
                                  />
                                </div>
                              </div>
                            </div>
                            <button
                              onClick={(e) => {
                                const container = e.target.previousSibling;
                                const activityInput = container.querySelector('input[type="text"]');
                                const priceInput = container.querySelector('input[type="number"]');
                                if (activityInput.value.trim()) {
                                  const price = priceInput.value.trim();
                                  const updatedItinerary = [...selectedTrip.itinerary];
                                  updatedItinerary[dayIdx].activities = [
                                    ...(updatedItinerary[dayIdx].activities || []),
                                    {
                                      text: activityInput.value.trim(),
                                      price: price || null,
                                      priceNote: "User added estimate"
                                    }
                                  ];
                                  handleUpdate("itinerary", updatedItinerary);
                                  activityInput.value = '';
                                  priceInput.value = '';
                                }
                              }}
                              style={{
                                backgroundColor: "transparent",
                                color: "#4b999e",
                                padding: "0.5rem 1rem",
                                border: "1px solid #4b999e",
                                borderRadius: "0.4rem",
                                cursor: "pointer",
                                fontSize: "0.9rem",
                                fontWeight: "500",
                                alignSelf: "flex-end",
                                transition: "all 0.2s ease",
                              }}
                            >
                              Add
                            </button>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>

              {/* Budget Section */}
              <div style={{
                backgroundColor: "#FFF5F2",
                borderRadius: "0.75rem",
                padding: "1.5rem",
                border: "1px solid #e0e0e0",
                flex: 1,
                display: "flex",
                flexDirection: "column",
                overflowY: "auto",
                maxHeight: "1000px",
              }}>
                <h2 style={{ color: "#ec5e4e", marginBottom: "1.5rem", flexShrink: 0 }}>Budget Overview</h2>
                
                {/* Activities Cost Summary */}
                <div style={{
                  backgroundColor: "#fff",
                  borderRadius: "0.75rem",
                  padding: "1.25rem",
                  marginBottom: "1.5rem",
                  border: "1px solid #e0e0e0",
                }}>
                  <h3 style={{ 
                    color: "#4b999e", 
                    fontSize: "1.1rem",
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <span>Activities</span>
                    <span style={{ 
                      fontSize: "0.9rem", 
                      color: "#666",
                      fontStyle: "italic",
                      fontWeight: "normal"
                    }}>
                      (Estimated)
                    </span>
                  </h3>
                  <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
                    {selectedTrip.itinerary.map((day, dayIdx) => (
                      day.activities.map((activity, activityIdx) => {
                        if (typeof activity === 'string' || !activity.price) return null;
                        return (
                          <div key={`${dayIdx}-${activityIdx}`} style={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            padding: "0.75rem",
                            backgroundColor: "#fff",
                            borderRadius: "0.5rem",
                            border: "1px solid #e0e0e0",
                          }}>
                            <div style={{ display: "flex", flexDirection: "column", gap: "0.25rem" }}>
                              <span style={{ fontWeight: "500" }}>{activity.text}</span>
                              <span style={{ fontSize: "0.85rem", color: "#666" }}>{day.day}</span>
                            </div>
                            <span style={{ 
                              fontWeight: "600",
                              color: "#4b999e"
                            }}>
                              ${activity.price} USD
                            </span>
                          </div>
                        );
                      })
                    ))}
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      padding: "1rem",
                      backgroundColor: "#fff",
                      borderRadius: "0.5rem",
                      border: "1px solid #e0e0e0",
                      marginTop: "0.5rem",
                      fontWeight: "600",
                    }}>
                      <span>Total Activities Cost</span>
                      <span style={{ color: "#4b999e" }}>
                        ${(() => {
                          const total = selectedTrip.itinerary.reduce((sum, day) => {
                            return sum + day.activities.reduce((daySum, activity) => {
                              if (typeof activity === 'string' || !activity.price) return daySum;
                              return daySum + parseInt(activity.price);
                            }, 0);
                          }, 0);
                          return total || 0;
                        })()} USD
                      </span>
                    </div>
                  </div>
                </div>

                {/* Flight Cost Section */}
                <div style={{
                  backgroundColor: "#fff",
                  borderRadius: "0.75rem",
                  padding: "1.25rem",
                  marginBottom: "1.5rem",
                  border: "1px solid #e0e0e0",
                }}>
                  <h3 style={{ 
                    color: "#4b999e", 
                    fontSize: "1.1rem",
                    marginBottom: "1rem",
                    display: "flex",
                    alignItems: "center",
                    gap: "0.5rem"
                  }}>
                    <span>Flights</span>
                    <span style={{ 
                      fontSize: "0.9rem", 
                      color: "#666",
                      fontStyle: "italic",
                      fontWeight: "normal"
                    }}>
                      {(tripFlights) ? "(1 added)" : "(Not yet added)"}
                    </span>
                  </h3>
                  {tripFlights ? (
                  <div style={{
                    padding: "1rem",
                    backgroundColor: "#fff",
                    borderRadius: "0.5rem",
                    border: "1px solid #e0e0e0",
                  }}>
                    <div style={{ fontWeight: "600", color: "#333" }}>{tripFlights[0].airline}</div>
                    <div style={{ fontSize: "0.9rem", color: "#666" }}>
                      From: {tripFlights[0].route || "–"}<br />
                      Depart: {tripFlights[0].departure || "–"}<br />
                      Return: {tripFlights[0].return || "–"}<br />
                      Cost: {tripFlights[0].price ? `$${tripFlights[0].price}` : "N/A"}<br />
                      Airline(s): {(tripFlights[0].airlines || []).join(', ') || "N/A"}
                    </div>
                    {tripFlights[0].link && (
                      <a  
                        href={tripFlights[0].link} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        style={{ 
                          color: "#4b999e", 
                          fontSize: "0.9rem", 
                          textDecoration: "underline", 
                          marginTop: "0.25rem", 
                          display: "inline-block" 
                        }}
                      >
                        View Booking
                      </a>
                    )}
                  </div>
                ) : (
                  <div style={{
                    padding: "1rem",
                    backgroundColor: "#fff",
                    borderRadius: "0.5rem",
                    border: "1px solid #e0e0e0",
                    textAlign: "center",
                    color: "#666",
                  }}>
                    Add flight information to see cost estimates
                  </div>
                )}
              </div>
          

                {/* Hotel Cost Section */}
                  <div style={{
                    backgroundColor: "#fff",
                    borderRadius: "0.75rem",
                    padding: "1.25rem",
                    border: "1px solid #e0e0e0",
                  }}>
                    <h3 style={{ 
                      color: "#4b999e", 
                      fontSize: "1.1rem",
                      marginBottom: "1rem",
                      display: "flex",
                      alignItems: "center",
                      gap: "0.5rem"
                    }}>
                      <span>Accommodation</span>
                      <span style={{ 
                        fontSize: "0.9rem", 
                        color: "#666",
                        fontStyle: "italic",
                        fontWeight: "normal"
                      }}>
                        {tripHotels.length === 0 ? "(Not yet added)" : `(${tripHotels.length} added)`}
                      </span>
                    </h3>

                    {tripHotels.length === 0 ? (
                      <div style={{
                        padding: "1rem",
                        backgroundColor: "#fff",
                        borderRadius: "0.5rem",
                        border: "1px solid #e0e0e0",
                        textAlign: "center",
                        color: "#666",
                      }}>
                        Add hotel information to see cost estimates
                      </div>
                    ) : (
                      <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                        {tripHotels.map((hotel, idx) => (
                          <li key={idx} style={{
                            marginBottom: "1rem",
                            padding: "0.75rem",
                            border: "1px solid #eee",
                            borderRadius: "0.5rem",
                          }}>
                            <div style={{ fontWeight: "600", color: "#333" }}>{hotel.name}</div>
                            <div style={{ fontSize: "0.9rem", color: "#666" }}>
                              Check-in: {hotel.checkin}<br />
                              Check-out: {hotel.checkout}<br />
                              Cost: ${hotel.price}
                            </div>
                            {hotel.link && (
                              <a 
                                href={hotel.link} 
                                target="_blank" 
                                rel="noopener noreferrer"
                                style={{ color: "#4b999e", fontSize: "0.9rem", textDecoration: "underline", marginTop: "0.25rem", display: "inline-block" }}
                              >
                                View Booking
                              </a>
                            )}

                          </li>
                        ))}
                      </ul>
                    )}
                  </div>


                {/* Total Budget */}
                <div style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  padding: "1.25rem",
                  backgroundColor: "#fff",
                  borderRadius: "0.75rem",
                  border: "1px solid #e0e0e0",
                  marginTop: "1.5rem",
                  fontWeight: "600",
                  fontSize: "1.1rem",
                }}>
                  <span>Total Estimated Budget</span>
                  <span style={{ color: "#ec5e4e" }}>
                    ${(() => {
                      const activitiesTotal = selectedTrip.itinerary.reduce((sum, day) => {
                        return sum + day.activities.reduce((daySum, activity) => {
                          if (typeof activity === 'string' || !activity.price) return daySum;
                          return daySum + parseInt(activity.price);
                        }, 0);
                      }, 0);
                      // Single hotel price
                      const hotelTotal = tripHotels[0]?.price ? parseFloat(tripHotels[0].price) : 0;
                      // Flight cost (only one allowed)
                      const flightTotal = tripFlights?.[0]?.price ? parseFloat(tripFlights[0].price) : 0;


                      return (activitiesTotal + hotelTotal + flightTotal).toFixed(2);
                      //return (activitiesTotal + hotelTotal).toFixed(2);
                      //return activitiesTotal || 0;
                    })()} USD
                    <span style={{ 
                      fontSize: "0.9rem", 
                      color: "#666",
                      fontStyle: "italic",
                      fontWeight: "normal",
                      marginLeft: "0.5rem"
                    }}>
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          {/* Trip Statistics Block */}
          <div
            style={{
              position: "absolute",
              top: "8rem",
              right: "4rem",
              backgroundColor: "#f9fafb",
              padding: "1.5rem",
              borderRadius: "1rem",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
              width: "700px",
              fontFamily: "sans-serif",
              color: "#111827",
            }}
          >
            <h3
              style={{
                fontSize: "1.2rem",
                fontWeight: "700",
                marginBottom: "1rem",
              }}
            >
              Trip Statistics
            </h3>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.95rem",
                marginBottom: "0.25rem",
              }}
            >
              <span style={{ color: "#6b7280" }}>Total Trips</span>
              <span style={{ fontWeight: "600" }}>{trips.length}</span>
            </div>

            {/* Progress Bar */}
            <div
              style={{
                backgroundColor: "#e5e7eb",
                height: "10px",
                borderRadius: "8px",
                overflow: "hidden",
                marginBottom: "0.75rem",
              }}
            >
              <div
                style={{
                  width: `${
                    (trips.filter((t) => t.status === "Planning").length /
                      trips.length) *
                    100 || 0
                  }%`,
                  backgroundColor: "#10b981",
                  height: "100%",
                }}
              />
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: "0.85rem",
                color: "#6b7280",
              }}
            >
              <span>
                Planning: {trips.filter((t) => t.status === "Planning").length}
              </span>
              <span>
                Booked: {trips.filter((t) => t.status === "Booked").length}
              </span>
            </div>
          </div>

          <div
            style={{
              display: "flex",
              flexDirection: "column",
              alignItems: "flex-start",
              textAlign: "left",
              padding: "2rem 2rem 1rem 2rem",
              width: "100%",
              maxWidth: "none",
              margin: "0",
            }}
          >
            <h1
              style={{
                fontSize: "3rem",
                fontWeight: "800",
                color: "#4b999e",
                marginBottom: "0.5rem",
                lineHeight: "1.2",
                letterSpacing: "-0.5px",
              }}
            >
              My Trips
            </h1>

            <p
              style={{
                color: "#4b5563",
                fontSize: "1.1rem",
                fontWeight: "400",
                marginBottom: "1.5rem",
                maxWidth: "600px",
              }}
            >
              Plan, view, and manage all your upcoming adventures in one place.
            </p>

            <div style={{ display: "flex", gap: "1rem", alignItems: "center" }}>
              <input
                type="text"
                placeholder="Search trips by name or destination..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  padding: "0.75rem 1rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #ccc",
                  width: "600px",
                  fontSize: "1rem",
                }}
              />
              <button style={buttonStyle} onClick={() => setShowModal(true)}>
                + Add New Trip
              </button>
            </div>
          </div>

          {trips.length > 0 ? (
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                justifyContent: "flex-start",
                paddingLeft: "2rem",
                gap: "2rem",
                marginTop: "2rem",
              }}
            >
              {trips
                .filter((trip) =>
                  trip.name.toLowerCase().includes(searchQuery.toLowerCase())
                )
                .map((trip) => (
                  <div key={trip.id} style={tripCardStyle}>
                    {/* 📸 Header Image with overlay title */}
                    <div
                      style={{
                        position: "relative",
                        height: "220px", // taller image to match the design
                        overflow: "hidden",
                      }}
                    >
                      <img
                        src={trip.image || defaultImage}
                        alt={trip.name}
                        style={{
                          width: "100%",
                          height: "100%",
                          objectFit: "cover",
                        }}
                      />

                      {/* Title & tag overlay */}
                      <div
                        style={{
                          position: "absolute",
                          top: "1rem",
                          left: "1rem",
                          color: "white",
                          fontWeight: "600",
                          fontSize: "1.2rem",
                          textShadow: "0 2px 4px rgba(0, 0, 0, 0.6)",
                        }}
                      >
                        {trip.name}
                      </div>
                      <div
                        style={{
                          position: "absolute",
                          bottom: "1rem",
                          right: "1rem",

                          backgroundColor: "#e0e7ff",
                          color: "#3730a3",
                          fontSize: "0.75rem",
                          fontWeight: 600,
                          padding: "0.25rem 0.5rem",
                          borderRadius: "0.5rem",
                        }}
                      >
                        Planning
                      </div>
                    </div>

                    {/* 📍 Info section */}
                    <div style={{ padding: "1.25rem 1.25rem 1.75rem" }}>
                      <p
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          color: "#4b5563",
                          margin: "0.25rem 0",
                        }}
                      >
                        <MapPin size={18} color="#fb7185" />
                        {trip.destination || "—"}
                      </p>

                      <p
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          color: "#4b5563",
                          margin: "0.25rem 0",
                        }}
                      >
                        <Calendar size={18} color="#fb7185" />
                        {trip.start_date || "--"} – {trip.end_date || "--"}
                      </p>

                      <p
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: "0.5rem",
                          color: "#4b5563",
                          margin: "0.25rem 0",
                        }}
                      >
                        <Users size={18} color="#fb7185" />
                        {trip.members_id?.length || 0} travelers
                      </p>

                      {/* Tags */}
                      <div
                        style={{
                          display: "flex",
                          gap: "0.5rem",
                          margin: "1rem 0 0.5rem",
                        }}
                      >
                        <span style={tagStyle}> Flights</span>
                        <span style={tagStyle}>Hotels</span>
                        <span style={tagStyle}> Activities</span>
                      </div>

                      {/* Buttons */}
                      <div
                        style={{
                          display: "flex",
                          gap: "0.75rem",
                          marginTop: "1rem",
                        }}
                      >
                        <button
                          style={viewButtonStyle}
                          onClick={() => setSelectedTrip(fixItinerary(trip))}
                        >
                          View Details
                        </button>
                        <button
                          style={deleteButtonStyle}
                          onClick={() => {
                            setTripToDelete(trip);
                            setShowDeleteModal(true);
                          }}
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          ) : (
            <div style={placeholderStyle}>
              <p style={{ color: "#777" }}>You don't have any trips yet.</p>
            </div>
          )}
        </>
      )}

      {/* Add Trip Modal */}
      {showModal && (
        <div style={modalOverlayStyle}>
          <div style={{
            ...modalStyle,
            maxWidth: "400px",
          }}>
            <h2 style={{ 
              color: "#4b999e",
              marginBottom: "1.5rem",
              fontSize: "1.5rem"
            }}>
              Create New Trip
            </h2>
            <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <div>
                <label style={{
                  display: "block",
                  marginBottom: "0.5rem",
                  color: "#666",
                  fontSize: "0.9rem",
                  fontWeight: "500"
                }}>
                  Trip Name
                </label>
                <input
                  type="text"
                  value={groupName}
                  onChange={(e) => setGroupName(e.target.value)}
                  placeholder="Enter trip name"
                  style={{
                    width: "100%",
                    padding: "0.75rem",
                    borderRadius: "0.5rem",
                    border: "1px solid #e0e0e0",
                    fontSize: "1rem",
                  }}
                />
              </div>
              <div style={{ display: "flex", gap: "1rem", marginTop: "1rem" }}>
                <button
                  onClick={handleSave}
                  disabled={!groupName.trim()}
                  style={{
                    flex: 1,
                    backgroundColor: groupName.trim() ? "#4b999e" : "#ccc",
                    color: "#fff",
                    padding: "0.75rem",
                    border: "none",
                    borderRadius: "0.5rem",
                    cursor: groupName.trim() ? "pointer" : "not-allowed",
                    fontSize: "1rem",
                    fontWeight: "600",
                    transition: "all 0.2s ease",
                  }}
                >
                  Create Trip
                </button>
                <button
                  onClick={() => {
                    setShowModal(false);
                    setGroupName("");
                  }}
                  style={{
                    flex: 1,
                    backgroundColor: "transparent",
                    color: "#666",
                    padding: "0.75rem",
                    border: "1px solid #e0e0e0",
                    borderRadius: "0.5rem",
                    cursor: "pointer",
                    fontSize: "1rem",
                    fontWeight: "600",
                    transition: "all 0.2s ease",
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {showDeleteModal && (
        <div style={modalOverlayStyle}>
          <div style={modalStyle}>
            <h2 style={{ color: "#f44336" }}>Confirm Delete</h2>
            <p>
              Are you sure you want to delete{" "}
              <strong>{tripToDelete?.name}</strong>?
            </p>
            <div style={{ marginTop: "1rem", display: "flex", gap: "1rem" }}>
              <button
                style={{
                  ...saveButtonStyle,
                  backgroundColor: "#f44336",
                  flex: 1,
                }}
                onClick={handleDeleteTrip}
              >
                Yes, Delete
              </button>
              <button
                style={{
                  ...saveButtonStyle,
                  backgroundColor: "#ccc",
                  flex: 1,
                }}
                onClick={() => {
                  setShowDeleteModal(false);
                  setTripToDelete(null);
                }}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

// Styles
const containerStyle = {
  padding: "2rem",
  backgroundColor: "#f9f9f9", // or keep it white if preferred
};

const headingStyle = {
  fontSize: "2.5rem",
  color: "#4b999e",
  marginBottom: "1rem",
};

const textStyle = {
  fontSize: "1.1rem",
  marginBottom: "2rem",
  color: "#333",
};

const buttonStyle = {
  backgroundColor: "#ec5e4e",
  color: "#fff",
  padding: "0.75rem 1.5rem",
  fontSize: "1rem",
  fontWeight: "600",
  border: "none",
  borderRadius: "0.75rem",
  cursor: "pointer",
  display: "flex",
  alignItems: "center",
  gap: "0.5rem",
  boxShadow: "0 2px 8px rgba(236, 94, 78, 0.2)",
  transition: "all 0.2s ease",
};

buttonStyle[":hover"] = {
  backgroundColor: "#d84a3f",
  transform: "translateY(-2px)",
};

const placeholderStyle = {
  backgroundColor: "#f9f9f9",
  padding: "2rem",
  borderRadius: "1rem",
  boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
  textAlign: "center",
  maxWidth: "950px",
  marginInline: "auto",
};

const modalOverlayStyle = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(0,0,0,0.3)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 1000,
};

const modalStyle = {
  backgroundColor: "#fff",
  padding: "2rem",
  borderRadius: "1rem",
  width: "90%",
  maxWidth: "500px",
  textAlign: "left",
  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
};

const inputStyle = {
  width: "100%",
  padding: "0.75rem",
  fontSize: "1rem",
  borderRadius: "0.5rem",
  border: "1px solid #ccc",
  margin: "0.5rem 0 1rem",
};

const saveButtonStyle = {
  backgroundColor: "#4b999e",
  color: "#fff",
  padding: "0.5rem 1rem",
  border: "none",
  borderRadius: "0.5rem",
  fontWeight: "bold",
  cursor: "pointer",
  transition: "background 0.3s ease",
};

const tripCardStyle = {
  backgroundColor: "#fff",
  border: "1px solid #e5e7eb",
  borderRadius: "1rem",
  width: "360px",
  minHeight: "420px",
  boxShadow: "0 6px 16px rgba(0, 0, 0, 0.06)",
  overflow: "hidden",
  display: "flex",
  flexDirection: "column",
};

const tagStyle = {
  backgroundColor: "#f3f4f6",
  padding: "0.25rem 0.5rem",
  borderRadius: "0.5rem",
  fontSize: "0.75rem",
};

const viewButtonStyle = {
  flex: 1,
  backgroundColor: "#f9fafb",
  border: "1px solid #d1d5db",
  borderRadius: "0.5rem",
  padding: "0.5rem",
  fontWeight: 500,
  cursor: "pointer",
};

const deleteButtonStyle = {
  flex: 1,
  backgroundColor: "#fee2e2",
  color: "#b91c1c",
  border: "1px solid #fca5a5",
  borderRadius: "0.5rem",
  padding: "0.5rem",
  fontWeight: 500,
  cursor: "pointer",
};
