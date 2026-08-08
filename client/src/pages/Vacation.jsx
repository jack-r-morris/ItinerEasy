import { useState, useRef, useEffect } from 'react';
import { DateRange } from 'react-date-range';
import { supabase } from '../supabase';
import 'react-date-range/dist/styles.css';
import 'react-date-range/dist/theme/default.css';
import { ArrowRight } from "lucide-react";

const baseQuestions = [
  { q: "Hot or cold weather?", options: ["Hot", "Cold"] },
  { q: "Relaxing beach or active adventure?", options: ["Beach", "Adventure"] },
  { q: "Domestic or international?", options: ["Domestic", "International"] },
  { q: "Nature or city vibes?", options: ["Nature", "City"] },
];

export default function Vacation() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState([]);
  const [curatedQuestions, setCuratedQuestions] = useState([]);
  const [destination, setDestination] = useState(null);
  const [iataCode, setIataCode] = useState(null);
  const [loading, setLoading] = useState(false);
  const [swipeOffset, setSwipeOffset] = useState(0);
  const [isSwiping, setIsSwiping] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(null);
  const [priceEstimate, setPriceEstimate] = useState(5000);
  const [selectedDates, setSelectedDates] = useState(() => {
    const today = new Date();
    const oneWeekFromToday = new Date();
    oneWeekFromToday.setDate(today.getDate() + 7);
  
    return [
      {
        startDate: today,
        endDate: oneWeekFromToday,
        key: "selection",
      },
    ];
  });
  const [availableTrips, setAvailableTrips] = useState([]);
  const [showAddToTrip, setShowAddToTrip] = useState(false);
  const [selectedTripId, setSelectedTripId] = useState(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [firstTimeFlights, setFirstTimeFlights] = useState(true);
  const [firstTimeHotels, setFirstTimeHotels] = useState(true);

  const totalQuestions = [...baseQuestions, ...curatedQuestions];
  const currentQuestion = totalQuestions[step];
  const containerRef = useRef(null);
  const barRef = useRef(null);
  const knobRef = useRef(null);

  // For Amadeus API
  const [hotels, setHotels] = useState([]);
  const [flights, setFlights] = useState([]);
  const [loadingHotels, setLoadingHotels] = useState(false);
  const [loadingFlights, setLoadingFlights] = useState(false);
  const [refreshAttempted, setRefreshAttempted] = useState(false);
  const [hotelRefreshAttempted, setHotelRefreshAttempted] = useState(false);
  const fetchInProgress = useRef(false);

  const [userId, setUserId] = useState(null);
  const [origin, setOrigin] = useState(null);
  
  const [budgetAllocations, setBudgetAllocations] = useState({
    flights: 40,
    hotels: 30,
    activities: 15,
    food: 10,
    transportation: 5
  });


  // Flight and hotel adding to trips page
  function TripFlightButton({flight, origin, destination }) {
    const [showModal, setShowModal] = useState(false);
    const [userTrips, setUserTrips] = useState([]);
    const [selectedTripId, setSelectedTripId] = useState(null);
  
    useEffect(() => {
      if (showModal) fetchUserTrips();
    }, [showModal]);
  
    async function fetchUserTrips() {
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) return;
  
      const { data, error } = await supabase
        .from("trips")
        .select("*")
        .contains("members", [user.email]);
  
      if (error) {
        console.error("Error fetching trips:", error.message);
      } else {
        setUserTrips(data || []);
      }
    }
  
    async function handleConfirm() {
      if (!selectedTripId) return alert("Please select a trip.");
  
      const newFlight = {
        route: `${origin} to ${destination}`,
        price: flight?.price?.total || null,
        airlines: flight.validatingAirlineCodes || [],
        departure: flight.itineraries?.[0]?.segments?.[0]?.departure?.at,
        return: flight.itineraries?.[1]?.segments?.[0]?.departure?.at,
        link: `https://www.skyscanner.com/transport/flights/${origin.toLowerCase()}/${destination.toLowerCase()}/${flight.departureDate?.replace(/-/g, '')}/${flight.returnDate?.replace(/-/g, '')}/?adults=1&cabinclass=economy`,
      };
  
      const { error: updateError } = await supabase
        .from("trips")
        .update({ flights: [newFlight] })
        .eq("id", selectedTripId);
  
      if (updateError) {
        console.error("Add failed:", updateError.message);
        //alert("Failed to add flight.");
      } else {
        //alert("Flight added!");
        setShowModal(false);
        setSelectedTripId(null);
      }
    }
  
    return (
      <>
        <button
          onClick={() => setShowModal(true)}
          style={bookButtonStyle}
        >
          Add To Trip
        </button>
  
        {/* Modal: Render globally and center on screen */}
        {showModal && (
          <div
            style={{
              position: "fixed",
              top: 0, left: 0, right: 0, bottom: 0,
              backgroundColor: "rgba(0, 0, 0, 0.4)",
              display: "flex",
              justifyContent: "center",
              alignItems: "center",
              zIndex: 1000,
            }}
          >
            <div
              style={{
                backgroundColor: "#fff",
                borderRadius: "1rem",
                padding: "2rem",
                width: "90%",
                maxWidth: "420px",
                boxShadow: "0 20px 40px rgba(0, 0, 0, 0.2)",
                textAlign: "center",
              }}
            >
              <h2 style={{ fontSize: "1.35rem", fontWeight: 600, color: "#4b999e", marginBottom: "1.75rem" }}>
                Add to which trip?
              </h2>
  
              {userTrips.length === 0 ? (
                <p style={{ color: "#888" }}>No trips found. Create one first.</p>
              ) : (
                <ul style={{ marginBottom: "1.5rem", paddingLeft: 0 }}>
                  {userTrips.map((trip) => (
              
                      <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                        <input
                          type="radio"
                          name="trip"
                          value={trip.id}
                          checked={selectedTripId === trip.id}
                          onChange={() => setSelectedTripId(trip.id)}
                        />
                        {trip.name}
                      </label>
                      
                  ))}
                </ul>
              )}
  
              <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
                <button
                  onClick={() => setShowModal(false)}
                  style={{
                    background: "none",
                    border: "1px solid #ccc",
                    padding: "0.5rem 1rem",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  Cancel
                </button>
                <button
                  onClick={handleConfirm}
                  style={{
                    backgroundColor: "#4b999e",
                    color: "#fff",
                    border: "none",
                    padding: "0.5rem 1.2rem",
                    borderRadius: "8px",
                    fontWeight: 600,
                    cursor: "pointer",
                  }}
                >
                  Confirm
                </button>
              </div>
            </div>
          </div>
        )}
      </>
    );
  }
  


 function TripButton({ hotel,offer,  checkin, checkout }) {
  const [showModal, setShowModal] = useState(false);
  const [userTrips, setUserTrips] = useState([]);
  const [selectedTripId, setSelectedTripId] = useState(null);

  useEffect(() => {
    if (showModal) fetchUserTrips();
  }, [showModal]);

  async function fetchUserTrips() {
    const { data: { user }, error: userError } = await supabase.auth.getUser();
    if (userError || !user) return;

    const { data, error } = await supabase
      .from("trips")
      .select("*")
      .contains("members", [user.email]);

    if (error) {
      console.error("Error fetching trips:", error.message);
    } else {
      setUserTrips(data || []);
    }
  }

  async function handleConfirm() {
    if (!selectedTripId) return alert("Please select a trip.");
  
    // Step 1: Build the new hotel info
    const newHotel = {
      name: hotel.name,
      checkin,
      checkout,
      price: offer?.price?.total || null,
      roomType: offer?.room?.description?.text || "N/A",
      link: `https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotel.name)}&checkin=${checkin}&checkout=${checkout}&group_adults=1&no_rooms=1`,
    };
  
    // Step 2: Overwrite the hotels array with a single hotel
    const { error: updateError } = await supabase
      .from("trips")
      .update({ hotels: [newHotel] }) // overwrite with one
      .eq("id", selectedTripId);
  
    if (updateError) {
      console.error("Add failed:", updateError.message);
      //alert("Failed to add hotel.");
    } else {
      //alert("Hotel added!");
      setShowModal(false);
      setSelectedTripId(null);
    }
  }  

  return (
    <>
      <button
        onClick={() => setShowModal(true)}
        style={bookButtonStyle}
      >
        Add To Trip
      </button>

      {/* Modal: Render globally and center on screen */}
      {showModal && (
        <div
          style={{
            position: "fixed",
            top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.4)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 1000,
          }}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "2rem",
              borderRadius: "1rem",
              width: "90%",
              maxWidth: "420px",
              textAlign: "left",
              boxShadow: "0 4px 12px rgba(0, 0, 0, 0.15)",
            }}
          >
            <h2 style={{ fontSize: "1.35rem", fontWeight: 600, color: "#4b999e", marginBottom: "1.75rem" }}>
              Add to which trip?
            </h2>

            {userTrips.length === 0 ? (
              <p style={{ color: "#888" }}>No trips found. Create one first.</p>
            ) : (
              <ul style={{ marginBottom: "1.5rem", paddingLeft: 0 }}>
                {userTrips.map((trip) => (
                 
                    <label style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input
                        type="radio"
                        name="trip"
                        value={trip.id}
                        checked={selectedTripId === trip.id}
                        onChange={() => setSelectedTripId(trip.id)}
                      />
                      {trip.name}
                    </label>
              
                ))}
              </ul>
            )}

            <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem" }}>
              <button
                onClick={() => setShowModal(false)}
                style={{
                  background: "none",
                  border: "1px solid #ccc",
                  padding: "0.5rem 1rem",
                  borderRadius: "8px",
                  cursor: "pointer",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirm}
                style={{
                  backgroundColor: "#4b999e",
                  color: "#fff",
                  border: "none",
                  padding: "0.5rem 1.2rem",
                  borderRadius: "8px",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}




  
  useEffect(() => {
    const fetchUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (user) setUserId(user.id);
    };
    fetchUser();
  }, []);

  useEffect(() => {
    if (
      destination &&
      (!selectedDates[0].startDate || !selectedDates[0].endDate)
    ) {
      showCustomPopup("Please select your travel dates to see flight and hotel suggestions.", "info");
    }
  }, [destination]);

  useEffect(() => {
    const handleWheel = (e) => {
      if (!currentQuestion || loading) return;
      if (Math.abs(e.deltaX) < Math.abs(e.deltaY)) return;
      e.preventDefault();
      const delta = -e.deltaX;
      setIsSwiping(true);
      setSwipeOffset((prev) => {
        const next = prev + delta;
        if (next < -100) setHighlightedIndex(0);
        else if (next > 100) setHighlightedIndex(1);
        else setHighlightedIndex(null);
        return Math.max(Math.min(next, 200), -200);
      });

      clearTimeout(window._swipeTimeout);
      window._swipeTimeout = setTimeout(() => {
        if (swipeOffset < -100) {
          handleAnswer(currentQuestion.options[0]);
        } else if (swipeOffset > 100) {
          handleAnswer(currentQuestion.options[1]);
        } else {
          setSwipeOffset(0);
          setHighlightedIndex(null);
        }
        setIsSwiping(false);
      }, 100);
    };

    const container = containerRef.current;
    container?.addEventListener("wheel", handleWheel, { passive: false });

    return () => {
      container?.removeEventListener("wheel", handleWheel);
    };
  }, [currentQuestion, loading, swipeOffset]);

  useEffect(() => {
    const fetchTrips = async () => {
      try {
        // Get current user
        const {
          data: { user },
          error: authError,
        } = await supabase.auth.getUser();
  
        if (authError || !user) {
          console.error("User not authenticated:", authError?.message);
          setAvailableTrips([]);
          return;
        }
  
        // Fetch trips where the user is a member
        const { data, error } = await supabase
          .from("trips")
          .select("*")
          .contains("members", [user.email]);
  
        if (error) {
          console.error("Error fetching trips:", error.message);
          setAvailableTrips([]);
          return;
        }
  
        // format trips
        setAvailableTrips(data || []);
      } catch (err) {
        console.error("Unexpected error:", err.message);
        setAvailableTrips([]);
      }
    };
  
    fetchTrips();
  }, []);
  
  

  // Custom popup state
const [customPopup, setCustomPopup] = useState(null);

const showCustomPopup = (message, type) => {
    setCustomPopup({ message, type });
    setTimeout(() => setCustomPopup(null), 3000); // Auto-dismiss after 3 seconds
};

const addVacationToTrip = async (tripId) => {
  if (!tripId) {
    showCustomPopup("Invalid trip selected. Please try again.", "error");
    return;
  }

  try {
    const { data, error } = await supabase
      .from('trips')
      .select('*')
      .eq('id', tripId);

    if (error || !data || data.length === 0) {
      console.error("Error fetching trip:", error?.message || "Trip not found");
      showCustomPopup("Failed to fetch the selected trip.", "error");
      return;
    }

    const selectedTrip = data[0];

    const newSpot = {
      name: destination.trim(),
      voters: [],
    };

    const currentSpots = Array.isArray(selectedTrip.vacation_spots)
      ? selectedTrip.vacation_spots
      : [];

    const duplicate = currentSpots.some(
      (spot) => spot.name?.toLowerCase() === newSpot.name.toLowerCase()
    );

    if (duplicate) {
      showCustomPopup(`${destination} is already in the trip list.`, "info");
      return;
    }

    const updatedVacationSpots = currentSpots.concat(newSpot);

    const { error: updateError } = await supabase
      .from('trips')
      .update({ vacation_spots: updatedVacationSpots })
      .eq('id', tripId);

    if (updateError) {
      console.error("Error updating vacation spots:", updateError.message);
      showCustomPopup("Failed to add vacation to the trip.", "error");
      return;
    }

    showCustomPopup(`Successfully added ${destination} to ${selectedTrip.name}!`, "success");
    setShowAddToTrip(false);
  } catch (err) {
    console.error("Unexpected error while adding vacation:", err.message);
    showCustomPopup(`An unexpected error occurred: ${err.message}`, "error");
  }
};

  const handleAnswer = async (choice) => {
    setSwipeOffset(0);
    setHighlightedIndex(null);

    const updatedAnswers = [...answers, choice];
    setAnswers(updatedAnswers);
    const nextStep = step + 1;
    setStep(nextStep);

    if (nextStep === baseQuestions.length) {
      setLoading(true);
      try {
      const res = await fetch("/api/ai-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answers: updatedAnswers }),
      });
      const data = await res.json();
      setCuratedQuestions(data.questions || []);
      } catch (error) {
        console.error("Error generating questions:", error);
        showCustomPopup("Failed to generate questions. Please try again.", "error");
      } finally {
      setLoading(false);
      }
    }
    
    if (nextStep === totalQuestions.length && curatedQuestions.length > 0) {
      setLoading(true);
      
      try {
        let preferences = null;
        let origin = "SFO";

      const res = await fetch("/api/vacation-destination", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          answers: updatedAnswers,
          priceEstimate,
          selectedDates,
            preferences,
        }),
      });
      const data = await res.json();
      setDestination(data.destination);
        setIataCode(data.iata);
        setOrigin(origin);
      } catch (error) {
        console.error("Error getting destination:", error);
        showCustomPopup("Failed to get destination. Please try again.", "error");
      } finally {
      setLoading(false);
      }
    }
  };
  
  // Functions related to hotel and flight API
  const airlineNames = {
    "AA": "American Airlines",
    "UA": "United Airlines",
    "DL": "Delta Air Lines",
    "WN": "Southwest Airlines",
    "B6": "JetBlue",
    "AS": "Alaska Airlines",
    "NK": "Spirit Airlines",
    "F9": "Frontier Airlines",
    "HA": "Hawaiian Airlines",
    "AC": "Air Canada",
    "BA": "British Airways",
    "AF": "Air France",
    "LH": "Lufthansa",
    "KL": "KLM",
    "EK": "Emirates",
    "QR": "Qatar Airways",
    "EY": "Etihad Airways",
    "CX": "Cathay Pacific",
    "SQ": "Singapore Airlines",
    "OZ": "Asiana Airlines",
    "KE": "Korean Air",
    "JL": "Japan Airlines",
    "NZ": "Air New Zealand",
    "QF": "Qantas",
    "VA": "Virgin Australia",
    "AZ": "ITA Airways", 
    "TP": "TAP Air Portugal",
    "AV": "Avianca",
    "CM": "Copa Airlines",
    "G3": "GOL Linhas Aéreas",
    "AM": "Aeromexico",
    "AR": "Aerolíneas Argentinas",
    "ET": "Ethiopian Airlines",
    "SA": "South African Airways",
    "SK": "Scandinavian Airlines",
    "TK": "Turkish Airlines",
    "SU": "Aeroflot",
    "GA": "Garuda Indonesia",
    "VN": "Vietnam Airlines",
    "TG": "Thai Airways",
    "MH": "Malaysia Airlines",
    "PR": "Philippine Airlines",
    "AI": "Air India",
    "CZ": "China Southern Airlines",
    "CA": "Air China",
    "MU": "China Eastern Airlines",
    "WS": "WestJet"
  }

  const formatDateTime = (dateStr) => {
    if (!dateStr) return 'N/A';
    const options = {
      hour: 'numeric',
      minute: 'numeric',
      hour12: true,
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    };
    return new Date(dateStr).toLocaleString('en-US', options);
  };

  const formatDateToYYYYMMDD = (dateInput) => {
    const date = new Date(dateInput);
    const year = date.getFullYear();
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    return `${year}-${month}-${day}`;
  }

  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
    setFlights([]);
    setHotels([]);
            fetchInProgress.current = false;
  };

  const fetchFlights = async (origin) => {
    try {
        const flightRes = await fetch("/api/flights", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            origin,
            destination: iataCode,
            departureDate: selectedDates[0].startDate.toISOString().split("T")[0],
            returnDate: selectedDates[0].endDate.toISOString().split("T")[0],
          }),
        });
        const flightData = await flightRes.json();
        setFlights(flightData.flights);
      if (!flightData.flights || flightData.flights.length === 0) {
        showCustomPopup("No flights available for the selected dates. Please try different dates or check back later.", "info");
      } else {
        showCustomPopup("Flights loaded successfully!", "success");
      }
    } catch (err) {
      console.error("Failed to load flights:", err);
      showCustomPopup("Failed to load flights. Please try again.", "error");
    } finally {
        setLoadingFlights(false);
    }
  };

  const handleRefreshFlights = () => {
    setFlights([]);
    fetchInProgress.current = false;
    setLoadingFlights(true);
    setFirstTimeFlights(false);
    fetchFlights(origin);
  };

  const fetchHotels = async () => {
    try {
        const hotelRes = await fetch("/api/hotels", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            destination: iataCode,
            checkInDate: selectedDates[0].startDate.toISOString().split("T")[0],
            checkOutDate: selectedDates[0].endDate.toISOString().split("T")[0],
          }),
        });
        const hotelData = await hotelRes.json();
        setHotels(hotelData.hotels);
      if (!hotelData.hotels || hotelData.hotels.length === 0) {
        showCustomPopup("No hotels available for the selected dates. Please try different dates or check back later.", "info");
      } else {
        showCustomPopup("Hotels loaded successfully!", "success");
      }
      } catch (err) {
      console.error("Failed to load hotels:", err);
      showCustomPopup("Failed to load hotels. Please try again.", "error");
      } finally {
      setLoadingHotels(false);
    }
  };

  const handleRefreshHotels = () => {
    setHotels([]);
    fetchInProgress.current = false;
    setLoadingHotels(true);
    setFirstTimeHotels(false);
    fetchHotels();
  };

  const handleDrag = (e) => {
    const bar = barRef.current;
    if (!bar) return;

    const rect = bar.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const clampedX = Math.min(Math.max(0, x), rect.width);

    const newEstimate = Math.round((clampedX / rect.width) * 10000);
    setPriceEstimate(newEstimate);
  };

  const handleMouseDown = () => {
    const onMove = (e) => handleDrag(e);
    const onUp = () => {
      document.removeEventListener("mousemove", onMove);
      document.removeEventListener("mouseup", onUp);
    };
    document.addEventListener("mousemove", onMove);
    document.addEventListener("mouseup", onUp);
  };

  const cardStyle = {
    width: "100%",
    maxWidth: "300px",
    height: "300px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    fontSize: "1.6rem",
    fontWeight: "600",
    color: "#fff",
    borderRadius: "1.5rem",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    textAlign: "center",
    padding: "1.25rem",
    lineHeight: "1.4",
    flex: "1",
    position: "relative",
    overflow: "hidden",
    boxSizing: "border-box",
    "&:hover": {
      transform: "translateY(-6px) scale(1.02)",
      boxShadow: "0 12px 32px rgba(0,0,0,0.2)",
    },
    "&:active": {
      transform: "translateY(-3px) scale(0.98)",
      boxShadow: "0 6px 16px rgba(0,0,0,0.15)",
    },
  };

  const getOptionStyle = (option, index) => {
    const baseStyle = {
      ...cardStyle,
      transform: `translateX(${swipeOffset}px)`,
      transition: isSwiping ? "none" : "transform 0.3s ease",
    };

    // Style based on position (left = orange, right = blue)
    const positionStyle = index === 0 ? {
      background: "linear-gradient(135deg, #ec5e4e 0%, #ff7a6b 100%)",
      border: "3px solid #ec5e4e",
    } : {
      background: "linear-gradient(135deg, #4b999e 0%, #6bb5bb 100%)",
      border: "3px solid #4b999e",
    };

    return {
      ...baseStyle,
      ...positionStyle,
      backgroundColor: highlightedIndex === index ? "#4b999e" : undefined,
    };
  };

  const destinationContainerStyle = {
    textAlign: "center",
    margin: "2rem auto",
    padding: "2rem",
    backgroundColor: "#fafafa",
    borderRadius: "1.5rem",
    boxShadow: "0 8px 24px rgba(0,0,0,0.1)",
    width: "100%",
    minHeight: "300px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    boxSizing: "border-box",
  };

  const destinationTextStyle = {
    fontSize: "3rem",
    fontWeight: "700",
    color: "#ec5e4e",
    margin: "1.5rem 0",
    letterSpacing: "1px",
  };

  const destinationSubtextStyle = {
    fontSize: "1.4rem",
    color: "#666",
    marginBottom: "2rem",
  };

  const buttonContainerStyle = {
    display: "flex",
    justifyContent: "center",
    gap: "2rem",
    marginTop: "3rem",
  };

  const addToTripButtonStyle = {
    backgroundColor: "#ec5e4e",
    color: "#fff",
    padding: "1.2rem 2.5rem",
    fontSize: "1.3rem",
    fontWeight: "600",
    border: "none",
    borderRadius: "1rem",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    minWidth: "200px",
    position: "relative",
    overflow: "hidden",
    "&:hover": {
      transform: "translateY(-6px) scale(1.05)",
      boxShadow: "0 12px 32px rgba(236, 94, 78, 0.3)",
      backgroundColor: "#ff6b5b",
    },
    "&:active": {
      transform: "translateY(-2px) scale(0.98)",
      boxShadow: "0 6px 16px rgba(236, 94, 78, 0.2)",
    },
    "&::after": {
      content: '""',
      position: "absolute",
      top: "50%",
      left: "50%",
      width: "5px",
      height: "5px",
      background: "rgba(255, 255, 255, 0.5)",
      opacity: 0,
      borderRadius: "100%",
      transform: "scale(1, 1) translate(-50%)",
      transformOrigin: "50% 50%",
    },
    "&:focus:not(:active)::after": {
      animation: "ripple 1s ease-out",
    },
  };

  const startOverButtonStyle = {
    backgroundColor: "#4b999e",
    color: "#fff",
    padding: "1.2rem 2.5rem",
    fontSize: "1.3rem",
    fontWeight: "600",
    border: "none",
    borderRadius: "1rem",
    cursor: "pointer",
    boxShadow: "0 8px 24px rgba(0,0,0,0.15)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    minWidth: "200px",
    position: "relative",
    overflow: "hidden",
    "&:hover": {
      transform: "translateY(-6px) scale(1.05)",
      boxShadow: "0 12px 32px rgba(75, 153, 158, 0.3)",
      backgroundColor: "#5ba8ad",
    },
    "&:active": {
      transform: "translateY(-2px) scale(0.98)",
      boxShadow: "0 6px 16px rgba(75, 153, 158, 0.2)",
    },
    "&::after": {
      content: '""',
      position: "absolute",
      top: "50%",
      left: "50%",
      width: "5px",
      height: "5px",
      background: "rgba(255, 255, 255, 0.5)",
      opacity: 0,
      borderRadius: "100%",
      transform: "scale(1, 1) translate(-50%)",
      transformOrigin: "50% 50%",
    },
    "&:focus:not(:active)::after": {
      animation: "ripple 1s ease-out",
    },
  };

  const handleStartOver = () => {
    setStep(0);
    setAnswers([]);
    setCuratedQuestions([]);
    setDestination(null);
    setIataCode(null);
    const today = new Date();
const oneWeekFromToday = new Date();
oneWeekFromToday.setDate(today.getDate() + 7);

setSelectedDates([
  {
    startDate: today,
    endDate: oneWeekFromToday,
    key: "selection",
  },
]);
    setFlights([]);
    setHotels([]);
  };

  const questionContainerStyle = {
    textAlign: "center",
    width: "100%",
    margin: "1.5rem auto",
    padding: "0 1rem",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    minHeight: "450px",
    alignItems: "center",
    boxSizing: "border-box",
  };

  const questionStyle = {
    fontSize: "2.2rem",
    marginBottom: "2.5rem",
    color: "#4b999e",
    fontWeight: "700",
    textAlign: "center",
    lineHeight: "1.4",
    maxWidth: "800px",
  };

  const cardContainerStyle = {
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    gap: "2.5rem",
    width: "100%",
    margin: "0 auto",
    minHeight: "350px",
    boxSizing: "border-box",
  };

  const dateSelectionPromptStyle = {
    textAlign: "center",
    margin: "2rem 0",
    padding: "1rem",
    backgroundColor: "#f8f9fa",
    borderRadius: "0.75rem",
    color: "#4b999e",
    fontSize: "1.1rem",
    fontWeight: "500",
  };

  const loadingIndicatorStyle = {
    marginTop: "1rem",
    color: "#4b999e",
    textAlign: "center",
    padding: "2rem",
    backgroundColor: "#fff",
    borderRadius: "0.75rem",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    gap: "1rem",
    minHeight: "120px",
    justifyContent: "center",
    border: "1px solid #e0e0e0",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  };

  const spinnerStyle = {
    width: "40px",
    height: "40px",
    border: "4px solid #f3f3f3",
    borderTop: "4px solid #4b999e",
    borderRadius: "50%",
    animation: "spin 1s linear infinite",
  };

  const loadingTextStyle = {
    fontSize: "1.1rem",
    color: "#4b999e",
    fontWeight: "500",
  };

  const noResultsStyle = {
    marginTop: "2rem",
    color: "#4b999e",
    textAlign: "center",
    padding: "2rem",
    backgroundColor: "#f8f9fa",
    borderRadius: "0.75rem",
    minHeight: "120px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "1rem",
    border: "1px solid #e0e0e0",
  };

  const noResultsIconStyle = {
    fontSize: "2rem",
    color: "#ec5e4e",
    marginBottom: "0.5rem",
  };

  const noResultsTitleStyle = {
    fontSize: "1.2rem",
    fontWeight: "600",
    color: "#333",
    marginBottom: "0.5rem",
  };

  const noResultsTextStyle = {
    fontSize: "1rem",
    color: "#666",
    lineHeight: "1.5",
  };

  const resultsGridStyle = {
    display: "grid",
    gridTemplateColumns: "1fr 1fr",
    gap: "2rem",
    marginTop: "2rem",
    minHeight: "600px",
    width: "100%",
    boxSizing: "border-box",
  };

  const resultsContainerStyle = {
    marginTop: "0.5rem",
    textAlign: "left",
    maxHeight: "500px",
    overflowY: "auto",
    border: "1px solid #e0e0e0",
    padding: "1rem",
    borderRadius: "0.75rem",
    backgroundColor: "#fff",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    minHeight: "400px",
    width: "100%",
    boxSizing: "border-box",
  };

  const resultItemHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "1rem",
    flexWrap: "wrap",
    marginBottom: "1rem",
    padding: "0.75rem",
    backgroundColor: "#f8f9fa",
    borderRadius: "0.5rem",
    borderBottom: "1px solid #e0e0e0",
  };

  const resultsTitleStyle = {
    fontSize: "1.1rem",
    color: "#4b999e",
    margin: 0,
    fontWeight: "600",
    flex: "1",
    minWidth: "200px",
  };

  const resultsColumnStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.75rem",
    minHeight: "600px",
    minWidth: "0",
    padding: "1rem",
    backgroundColor: "#fafafa",
    borderRadius: "1rem",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  };

  const sectionHeaderContainerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "0.75rem",
    paddingBottom: "0.75rem",
    borderBottom: "2px solid #e0e0e0",
  };

  const sectionHeaderStyle = {
    color: "#4b999e",
    fontSize: "1.3rem",
    fontWeight: "600",
    margin: 0,
  };

  const resultsListStyle = {
    listStyle: "none",
    padding: 0,
    margin: 0,
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const resultItemStyle = {
    padding: "1.25rem",
    backgroundColor: "#fff",
    borderRadius: "0.75rem",
    border: "1px solid #e0e0e0",
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
  };

  const refreshButtonStyle = {
    backgroundColor: "transparent",
    color: "#4b999e",
    padding: "0.8rem 1.5rem",
    fontSize: "1.1rem",
    fontWeight: "600",
    border: "2px solid #4b999e",
    borderRadius: "0.75rem",
    cursor: "pointer",
    boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    position: "relative",
    overflow: "hidden",
    "&:hover": {
      transform: "translateY(-4px) scale(1.05)",
      boxShadow: "0 8px 24px rgba(75, 153, 158, 0.2)",
      backgroundColor: "rgba(75, 153, 158, 0.05)",
    },
    "&:active": {
      transform: "translateY(-2px) scale(0.98)",
      boxShadow: "0 6px 16px rgba(75, 153, 158, 0.15)",
      backgroundColor: "rgba(75, 153, 158, 0.1)",
    },
  };

  const flightInfoStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    flexGrow: 1,
    minWidth: "200px",
  };

  const flightRouteStyle = {
    fontSize: "1rem",
    color: "#333",
  };

  const flightDetailsStyle = {
    display: "flex",
    gap: "2rem",
    marginTop: "0.5rem",
    color: "#666",
  };

  const hotelInfoStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.5rem",
    flexGrow: 1,
    minWidth: "200px",
  };

  const hotelNameStyle = {
    fontSize: "1.1rem",
    color: "#333",
  };

  const hotelDetailsStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "0.25rem",
    color: "#666",
  };

  const bookButtonStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
    backgroundColor: "#4b999e",
    color: "#fff",
    padding: "0.8rem 1.5rem",
    borderRadius: "0.75rem",
    textDecoration: "none",
    fontWeight: "600",
    fontSize: "1.1rem",
    whiteSpace: "nowrap",
    transition: "all 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
    minWidth: "140px",
    justifyContent: "center",
    boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
    position: "relative",
    overflow: "hidden",
    "&:hover": {
      transform: "translateY(-4px) scale(1.05)",
      boxShadow: "0 8px 24px rgba(75, 153, 158, 0.3)",
      backgroundColor: "#5ba8ad",
    },
    "&:active": {
      transform: "translateY(-2px) scale(0.98)",
      boxShadow: "0 6px 16px rgba(75, 153, 158, 0.2)",
    },
  };

  const flightRouteContainerStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    marginBottom: "1rem",
    width: "100%",
  };

  const flightRouteBoxStyle = {
    backgroundColor: "#f8f9fa",
    borderRadius: "0.75rem",
    padding: "1rem",
    border: "1px solid #e0e0e0",
  };

  const flightRouteHeaderStyle = {
    fontSize: "1rem",
    fontWeight: "600",
    color: "#4b999e",
    marginBottom: "0.5rem",
  };

  const flightRouteDetailsStyle = {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "0.5rem",
  };

  const flightTimeStyle = {
    fontSize: "0.9rem",
    color: "#333",
    fontWeight: "500",
  };

  const flightAirportStyle = {
    fontSize: "1.1rem",
    fontWeight: "600",
    color: "#4b999e",
  };

  const flightArrowStyle = {
    color: "#666",
    margin: "0 0.5rem",
  };

  const flightSummaryStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "1rem",
    backgroundColor: "#fff",
    borderRadius: "0.75rem",
    border: "1px solid #e0e0e0",
    flexWrap: "wrap",
    gap: "1rem",
  };

  const flightPriceStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const priceLabelStyle = {
    fontSize: "0.9rem",
    color: "#666",
  };

  const priceValueStyle = {
    fontSize: "1.2rem",
    fontWeight: "600",
    color: "#4b999e",
  };

  const flightAirlineStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const airlineLabelStyle = {
    fontSize: "0.9rem",
    color: "#666",
  };

  const airlineValueStyle = {
    fontSize: "0.9rem",
    color: "#333",
    fontWeight: "500",
  };

  const hotelHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: "1rem",
  };

  const hotelPriceStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const hotelDetailsBoxStyle = {
    backgroundColor: "#f8f9fa",
    borderRadius: "0.75rem",
    padding: "1rem",
    border: "1px solid #e0e0e0",
  };

  const hotelDetailsRowStyle = {
    display: "flex",
    gap: "2rem",
    marginBottom: "0.5rem",
    "&:last-child": {
      marginBottom: 0,
    },
  };

  const hotelDetailItemStyle = {
    display: "flex",
    alignItems: "center",
    gap: "0.5rem",
  };

  const detailLabelStyle = {
    fontSize: "0.9rem",
    color: "#666",
    fontWeight: "500",
  };

  const detailValueStyle = {
    fontSize: "0.9rem",
    color: "#333",
    fontWeight: "500",
  };

  const resultsHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: "1.5rem",
    flexWrap: "wrap",
    gap: "1rem",
  };

  const resultItemContentStyle = {
    display: "flex",
    flexDirection: "column",
    gap: "1rem",
    flexGrow: 1,
  };

  const resultItemFooterStyle = {
    display: "flex",
    justifyContent: "flex-end",
    marginTop: "0.5rem",
  };

  useEffect(() => {
    if (!destination || !iataCode) return;

    const fetchUserOrigin = async () => {
      try {
        let uid = userId;
        let origin = "SFO"; // Default origin

        if (!uid) {
          const { data: { user }, error } = await supabase.auth.getUser();
          if (!user) {
            console.log("User not logged in, using default origin");
            setOrigin(origin);
            return;
          }
          uid = user.id;
        }

        try {
          const { data: userData, error } = await supabase
            .from("profiles")
            .select("origin")
            .eq("id", uid)
            .single();

          if (userData?.origin) {
            origin = userData.origin;
          }
        } catch (error) {
          console.error("Error fetching user origin:", error);
          // Continue with default origin if there's an error
        }

        setOrigin(origin);
      } catch (err) {
        console.error("Failed to load user data:", err);
        setOrigin("SFO"); // Set default origin on error
      }
    };

    fetchUserOrigin();
  }, [destination, iataCode]);

  return (
    <div style={wrapperStyle}>
      <style>
        {`
          .rdrCalendarWrapper {
            width: 100% !important;
            max-width: 350px !important;
          }
          .rdrMonth {
            width: 100% !important;
          }
          .rdrMonthAndYearWrapper {
            width: 100% !important;
          }
          .rdrDateDisplayWrapper {
            width: 100% !important;
          }
          .rdrDateDisplay {
            width: 100% !important;
          }
          .rdrDateDisplayItem {
            width: 100% !important;
          }
        `}
      </style>
      <div style={mainContainerStyle} ref={containerRef}>
        <h1 style={headingStyle}>Vacation Picker</h1>
        <p style={subtitleStyle}>Find your perfect destination based on your preferences</p>

        <div style={budgetSectionStyle}>
          <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem", color: "#4b999e" }}>Set Your Budget</h2>
          <p style={{ fontSize: "0.9rem", color: "#666", marginBottom: "1rem", lineHeight: "1.4" }}>
            Set your total budget and allocate it across different categories.
          </p>
          <div
            ref={barRef}
            style={sliderContainerStyle}
            onClick={handleDrag}
          >
            <div
              ref={knobRef}
              onMouseDown={handleMouseDown}
              style={{
                ...sliderKnobStyle,
                left: `calc(${(priceEstimate / 10000) * 100}% - 12px)`,
              }}
            />
          </div>
          <div style={budgetValueStyle}>
            ${priceEstimate.toLocaleString()}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginTop: "0.5rem", fontSize: "0.8rem", color: "#666" }}>
            <span>Economy</span>
            <span>Luxury</span>
          </div>
        </div>

        {loading ? (
          <div style={loadingStyle}>
            <div className="spinner" style={spinnerStyle}></div>
            <p style={questionStyle}>
              {step === baseQuestions.length
                ? "Generating curated questions..."
                : "Selecting personalized destination..."}
            </p>
          </div>
        ) : destination ? (
          <>
            <div style={destinationContainerStyle}>
              <p style={destinationSubtextStyle}>Your perfect vacation spot is:</p>
              <h2 style={destinationTextStyle}>{destination}</h2>
              <div style={buttonContainerStyle}>
                    <button
                    style={addToTripButtonStyle}
                    onClick={() => setShowAddToTrip(true)}
                    >
                    Add to Trip
                    </button>
                <button
                  style={startOverButtonStyle}
                  onClick={handleStartOver}
                >
                  Start Over
                    </button>
                </div>
            </div>

            {!selectedDates[0].startDate && !selectedDates[0].endDate && !loadingFlights && !loadingHotels && (
              <div style={dateSelectionPromptStyle}>
                <p>Select your travel dates to see available flights and hotels</p>
                </div>
                )}

            <div style={resultsGridStyle}>
              {/* Flights Column */}
              <div style={resultsColumnStyle}>
                <div style={sectionHeaderContainerStyle}>
                  <h2 style={sectionHeaderStyle}>Flights</h2>
                  {selectedDates[0].startDate && selectedDates[0].endDate && !loadingFlights && (
                    <button
                      style={refreshButtonStyle}
                      onClick={handleRefreshFlights}
                    >
                      Load Flights
                    </button>
                  )}
                </div>

                {loadingFlights ? (
                  <div style={loadingIndicatorStyle}>
                    <div style={spinnerStyle}></div>
                    <p style={loadingTextStyle}>Searching for available flights...</p>
                  </div>
                ) : (
                  <>
                    {destination && selectedDates[0].startDate && selectedDates[0].endDate && (!flights || flights.length === 0) && firstTimeFlights && (
                      <div style={noResultsStyle}>
                        <div style={noResultsIconStyle}>✈️</div>
                        <div style={noResultsTitleStyle}>Ready to Search Flights</div>
                        <div style={noResultsTextStyle}>
                          Click "Load Flights" to see available flights for your selected dates.
                        </div>
                  </div>
                )}

                    {destination && selectedDates[0].startDate && selectedDates[0].endDate && (!flights || flights.length === 0) && !firstTimeFlights && (
                      <div style={noResultsStyle}>
                        <div style={noResultsIconStyle}>✈️</div>
                        <div style={noResultsTitleStyle}>No Flights Found</div>
                        <div style={noResultsTextStyle}>
                          We couldn't find any flights for your selected dates. Please try different dates or check back later.
                        </div>
                  </div>
                )}

                {!loadingFlights && flights && flights.length > 0 && (
                      <div style={resultsContainerStyle}>
                        
                        <div style={{ ...resultItemHeaderStyle, display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '12px' }}>
                        <h3 style={resultsTitleStyle}>
                          Available Flights from {origin} to {destination} ({iataCode})
                        </h3>
                        

                      </div>

                        <ul style={resultsListStyle}>
                          {flights.map((flight, idx) => {
                            const outbound = flight.itineraries?.[0]?.segments || [];
                            const inbound = flight.itineraries?.[1]?.segments || [];

                            return (
                              <li key={idx} style={resultItemStyle}>
                                <div style={resultItemContentStyle}>
                                  <div style={flightRouteContainerStyle}>
                                    <div style={flightRouteBoxStyle}>
                                      <div style={flightRouteHeaderStyle}>Outbound</div>
                                      <div style={flightRouteDetailsStyle}>
                                        <div style={flightTimeStyle}>
                                          {formatDateTime(flight.itineraries?.[0]?.segments?.[0]?.departure?.at)}
                                        </div>
                                        <div style={flightAirportStyle}>
                                          {flight.itineraries?.[0]?.segments?.[0]?.departure?.iataCode}
                                        </div>
                                        <div style={flightArrowStyle}>➡️</div>
                                        <div style={flightTimeStyle}>
                                          {formatDateTime(flight.itineraries?.[0]?.segments?.[flight.itineraries?.[0]?.segments?.length - 1]?.arrival?.at)}
                                        </div>
                                        <div style={flightAirportStyle}>
                                          {flight.itineraries?.[0]?.segments?.[flight.itineraries?.[0]?.segments?.length - 1]?.arrival?.iataCode}
                                        </div>
                                      </div>
                                    </div>

                                    <div style={flightRouteBoxStyle}>
                                      <div style={flightRouteHeaderStyle}>Return</div>
                                      <div style={flightRouteDetailsStyle}>
                                        <div style={flightTimeStyle}>
                                          {formatDateTime(flight.itineraries?.[1]?.segments?.[0]?.departure?.at)}
                                        </div>
                                        <div style={flightAirportStyle}>
                                          {flight.itineraries?.[1]?.segments?.[0]?.departure?.iataCode}
                                        </div>
                                        <div style={flightArrowStyle}>➡️</div>
                                        <div style={flightTimeStyle}>
                                          {formatDateTime(flight.itineraries?.[1]?.segments?.[flight.itineraries?.[1]?.segments?.length - 1]?.arrival?.at)}
                                        </div>
                                        <div style={flightAirportStyle}>
                                          {flight.itineraries?.[1]?.segments?.[flight.itineraries?.[1]?.segments?.length - 1]?.arrival?.iataCode}
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  <div style={flightSummaryStyle}>
                                    <div style={flightPriceStyle}>
                                      <span style={priceLabelStyle}>Price:</span>
                                      <span style={priceValueStyle}>${flight.price?.total}</span>
                                    </div>
                                    <div style={flightAirlineStyle}>
                                      <span style={airlineLabelStyle}>Airline(s):</span>
                                      <span style={airlineValueStyle}>
                                        {flight.validatingAirlineCodes?.map(code => airlineNames[code] || code).join(', ') || 'N/A'}
                                      </span>
                                    </div>
                                  </div>
                                  <div style={{ display: 'flex', gap: '10px', marginTop: '10px' }}>
                                    <TripFlightButton
                                      flight={flight}
                                      origin={origin}
                                      destination={iataCode}
                                    />
                                    <a
                                      href={`https://www.skyscanner.com/transport/flights/${origin?.toLowerCase()}/${iataCode?.toLowerCase()}/${formatDateToYYYYMMDD(selectedDates[0].startDate).replace(/-/g, '')}/${formatDateToYYYYMMDD(selectedDates[0].endDate).replace(/-/g, '')}/?adults=1&cabinclass=economy`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      style={bookButtonStyle}
                                    >
                                      Book Flights <ArrowRight size={20} />
                                    </a>
                                  </div>
                                </div>
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    )}
                  </>
                )}
                </div>

                {/* Hotels Column */}
                <div style={resultsColumnStyle}>
                  <div style={sectionHeaderContainerStyle}>
                    <h2 style={sectionHeaderStyle}>Hotels</h2>
                    {selectedDates[0].startDate && selectedDates[0].endDate && !loadingHotels && (
                      <button
                        style={refreshButtonStyle}
                        onClick={handleRefreshHotels}
                      >
                        Load Hotels
                      </button>
                    )}
                  </div>

                  {loadingHotels ? (
                    <div style={loadingIndicatorStyle}>
                      <div style={spinnerStyle}></div>
                      <p style={loadingTextStyle}>Searching for available hotels...</p>
                    </div>
                  ) : (
                    <>
                      {destination && selectedDates[0].startDate && selectedDates[0].endDate && (!hotels || hotels.length === 0) && firstTimeHotels && (
                        <div style={noResultsStyle}>
                          <div style={noResultsIconStyle}>🏨</div>
                          <div style={noResultsTitleStyle}>Ready to Search Hotels</div>
                          <div style={noResultsTextStyle}>
                            Click "Load Hotels" to see available hotels for your selected dates.
                          </div>
                  </div>
                )}

                      {destination && selectedDates[0].startDate && selectedDates[0].endDate && (!hotels || hotels.length === 0) && !firstTimeHotels && (
                        <div style={noResultsStyle}>
                          <div style={noResultsIconStyle}>🏨</div>
                          <div style={noResultsTitleStyle}>No Hotels Found</div>
                          <div style={noResultsTextStyle}>
                            We couldn't find any hotels for your selected dates. Please try different dates or check back later.
                          </div>
                  </div>
                )}

                {!loadingHotels && hotels && hotels.length > 0 && (
                        <div style={resultsContainerStyle}>
                          <div style={resultItemHeaderStyle}>
                            <h3 style={resultsTitleStyle}>
                      Available Hotels in {destination}
                    </h3>
                          </div>
                          <ul style={resultsListStyle}>
                      {hotels.map((hotelData, idx) => {
                        const hotel = hotelData.hotel;
                        const offer = hotelData.offers?.[0];

                        if (!hotel || !offer) return null;

                        const checkin = formatDateToYYYYMMDD(selectedDates[0].startDate);
                        const checkout = formatDateToYYYYMMDD(selectedDates[0].endDate);

                        return (
                                <li key={idx} style={resultItemStyle}>
                                  <div style={resultItemContentStyle}>
                                    <div style={hotelHeaderStyle}>
                                      <h4 style={hotelNameStyle}>{hotel.name}</h4>
                                      <div style={hotelPriceStyle}>
                                        <span style={priceLabelStyle}>Price:</span>
                                        <span style={priceValueStyle}>${offer.price?.total}</span>
                              </div>
                              </div>
                                    <div style={hotelDetailsBoxStyle}>
                                      <div style={hotelDetailsRowStyle}>
                                        <div style={hotelDetailItemStyle}>
                                          <span style={detailLabelStyle}>Room Type:</span>
                                          <span style={detailValueStyle}>{offer.room?.description?.text || "N/A"}</span>
                              </div>
                              </div>
                                      <div style={hotelDetailsRowStyle}>
                                        <div style={hotelDetailItemStyle}>
                                          <span style={detailLabelStyle}>Check-in:</span>
                                          <span style={detailValueStyle}>{offer.checkInDate}</span>
                            </div>
                                        <div style={hotelDetailItemStyle}>
                                          <span style={detailLabelStyle}>Check-out:</span>
                                          <span style={detailValueStyle}>{offer.checkOutDate}</span>
                                        </div>
                                      </div>
                                    </div>
                                  </div>
                                  <div style={{ ...resultItemFooterStyle, display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                  <TripButton hotel={hotel} offer={offer} checkin={checkin} checkout={checkout} />

                                  <a
                                    href={`https://www.booking.com/searchresults.html?ss=${encodeURIComponent(hotel.name)}&checkin=${checkin}&checkout=${checkout}&group_adults=1&no_rooms=1`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    style={bookButtonStyle}
                                  >
                                    Book Hotel <ArrowRight size={20} />
                                  </a>
                                </div>

                          </li>
                        );
                      })}
                    </ul>
                  </div>
                )}
                    </>
                  )}
                </div>
              </div>

                {showAddToTrip && (
                <div style={modalOverlayStyle}>
                    <div style={modalContentStyle}>
                    <h3 style={{ marginBottom: "1rem", color: "#4b999e" }}>
                        Select a Trip to Add "{destination}"
                    </h3>
                    {availableTrips.length > 0 ? (
                        <div style={{ marginBottom: "1rem" }}>
                            {availableTrips.map((trip) => (
                                <button
                                    key={trip.id}
                                    style={tripButtonStyle}
                                    onClick={() => addVacationToTrip(trip.id)} // Directly pass the ID
                                >
                                    {trip.name}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p>No trips available. Create one first!</p>
                    )}
                    <button
                        style={{ ...addToTripButtonStyle, backgroundColor: "#ccc" }}
                        onClick={() => setShowAddToTrip(false)}
                    >
                        Cancel
                    </button>
                    </div>
                </div>
                )}
          </>
        ) : currentQuestion ? (
          <div style={questionContainerStyle}>
            <p style={questionStyle}>{currentQuestion.q}</p>
            <div style={cardContainerStyle}>
              {currentQuestion.options.map((option, index) => (
                <div
                  key={option}
                  onClick={() => handleAnswer(option)}
                  style={getOptionStyle(option, index)}
                >
                  {option}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <p>Getting your personalized questions...</p>
        )}
      </div>
      
      <div style={sidebarStyle}>
        <div style={{ display: "flex", flexDirection: "column", gap: "2rem", width: "100%" }}>
          <div style={{ width: "100%" }}>
            <h2 style={{ marginBottom: "1rem", fontSize: "1.3rem", color: "#4b999e" }}>Budget Allocation</h2>
            <div style={budgetAllocationContainerStyle}>
              {Object.entries(budgetAllocations).map(([category, percentage]) => (
                <div key={category} style={{ marginBottom: "0.75rem" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "0.5rem" }}>
                    <span style={{ fontSize: "0.85rem", color: "#333", textTransform: "capitalize" }}>{category}</span>
                    <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={percentage}
                        onChange={(e) => { // handles user input
                          const newValue = parseInt(e.target.value) || 0;
                          const oldValue = budgetAllocations[category];
                          const difference = newValue - oldValue;
                          
                          const total = Object.values(budgetAllocations).reduce((sum, val) => sum + val, 0) - oldValue;
                          const remaining = 100 - total;
                          
                          if (newValue >= 0 && newValue <= 100 && difference <= remaining) {
                            setBudgetAllocations(prev => ({ // re-render updates 
                              ...prev,
                              [category]: newValue
                            }));
                          }
                        }}
              style={{
                          width: "45px",
                          padding: "0.2rem",
                          borderRadius: "0.25rem",
                          border: "1px solid #ccc",
                          textAlign: "center",
                          fontSize: "0.85rem"
                        }}
                      />
                      <span style={{ fontSize: "0.85rem", color: "#666" }}>%</span>
                      <span style={{ fontSize: "0.85rem", color: "#666", marginLeft: "0.5rem" }}>
                        ${Math.round((percentage / 100) * priceEstimate).toLocaleString()}
                      </span>
          </div>
          </div>
                  <div style={{ 
                    height: "4px", 
                    backgroundColor: "#e0e0e0", 
                    borderRadius: "2px",
                    overflow: "hidden"
                  }}>
                    <div style={{
                      width: `${percentage}%`,
                      height: "100%",
                      backgroundColor: "#4b999e",
                      borderRadius: "2px",
                      transition: "width 0.3s ease"
                    }} />
        </div>
                </div>
              ))}

              <div style={{ 
                marginTop: "1rem", 
                padding: "0.75rem", 
                backgroundColor: "#fff", 
                borderRadius: "0.5rem",
                border: "1px solid #e0e0e0",
                textAlign: "center"
              }}>
                <span style={{ 
                  fontSize: "0.9rem", 
                  color: Object.values(budgetAllocations).reduce((sum, val) => sum + val, 0) === 100 ? "#4b999e" : "#ec5e4e",
                  fontWeight: "600"
                }}>
                  {Object.values(budgetAllocations).reduce((sum, val) => sum + val, 0)}% Total
                </span>
                {Object.values(budgetAllocations).reduce((sum, val) => sum + val, 0) !== 100 && (
                  <p style={{ 
                    fontSize: "0.75rem", 
                    color: "#ec5e4e", 
                    marginTop: "0.25rem"
                  }}>
                    Please ensure allocations total 100%
                  </p>
                )}
              </div>
            </div>
        </div>

        <div style={{ width: "100%" }}>
            <h2 style={{ marginBottom: "1.5rem", fontSize: "1.5rem", color: "#4b999e" }}>Select Dates</h2>
            <div style={calendarContainerStyle}>
          <DateRange
            ranges={selectedDates}
            onChange={(item) => setSelectedDates([item.selection])}
            moveRangeOnFirstSelection={false}
            showDateDisplay={false}
            editableDateInputs={true}
            months={1}
            direction="vertical"
            minDate={new Date()}
                rangeColors={["#4b999e"]}
                dayDisplayFormat="d"
                weekdayDisplayFormat="EEEEEE"
                showMonthAndYearPickers={true}
                showMonthArrow={true}
                preventSnapRefocus={true}
                calendarFocus="forwards"
              />
            </div>
          </div>
        </div>
      </div>
    </div>  
  );
}

// Styles
const addToTripButtonHoverStyle = {
    transform: "scale(1.05)",
};

const wrapperStyle = {
  display: "flex",
  minHeight: "100vh",
  backgroundColor: "#f7f7f7",
  padding: "1rem",
  gap: "1rem",
  width: "100%",
  boxSizing: "border-box",
  position: "relative",
  overflow: "hidden", // Prevent body scrolling
};

const mainContainerStyle = {
  flex: "0 0 65%",
  backgroundColor: "#fff",
  borderRadius: "1rem",
  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  padding: "1.5rem",
  fontFamily: "'Helvetica Neue', sans-serif",
  minWidth: "0",
  boxSizing: "border-box",
  maxHeight: "calc(100vh - 2rem)", // Account for wrapper padding
  overflowY: "auto",
  overflowX: "hidden",
};

const sidebarStyle = {
  flex: "0 0 35%",
  backgroundColor: "#fff",
  padding: "1.5rem",
  borderRadius: "1rem",
  boxShadow: "0 4px 20px rgba(0,0,0,0.1)",
  display: "flex",
  flexDirection: "column",
  height: "calc(100vh - 2rem)", // Account for wrapper padding
  minWidth: "0",
  boxSizing: "border-box",
  position: "sticky",
  top: "1rem",
  overflowY: "auto",
};

const budgetAllocationContainerStyle = {
  width: "100%",
  padding: "1rem",
  backgroundColor: "#f0f0f0",
  borderRadius: "0.75rem",
  boxSizing: "border-box",
};

const calendarContainerStyle = {
  backgroundColor: "#fff",
  padding: "1rem",
  borderRadius: "0.75rem",
  boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
  height: "fit-content",
  width: "100%",
  boxSizing: "border-box",
  display: "flex",
  justifyContent: "center",
};

const headingStyle = {
  fontSize: "2.5rem",
  color: "#4b999e",
  marginBottom: "0.5rem",
  fontWeight: "700",
};

const subtitleStyle = {
  fontSize: "1.2rem",
  color: "#666",
  marginBottom: "2rem",
};

const budgetSectionStyle = {
  padding: "1.5rem",
  backgroundColor: "#fafafa",
  borderRadius: "0.75rem",
  marginBottom: "2rem",
  width: "100%",
  boxSizing: "border-box",
};

const budgetHeadingStyle = {
  fontSize: "1.2rem",
  color: "#333",
  marginBottom: "1rem",
};

const sliderContainerStyle = {
  position: "relative",
  height: "10px",
  background: "linear-gradient(to right, #ec5e4e, #4b999e)",
  borderRadius: "5px",
  marginBottom: "0.5rem",
  cursor: "pointer",
};

const sliderKnobStyle = {
  position: "absolute",
  top: "-7px",
  width: "24px",
  height: "24px",
  backgroundColor: "#fff",
  borderRadius: "50%",
  boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
  cursor: "grab",
  border: "2px solid #4b999e",
};

const budgetValueStyle = {
  fontSize: "1.5rem",
  fontWeight: "600",
  color: "#4b999e",
  textAlign: "center",
  marginTop: "1rem",
};

const loadingStyle = {
  display: "flex",
  flexDirection: "column",
  alignItems: "center",
  marginTop: "2rem",
};

const filterHeadingStyle = {
  fontSize: "1.2rem",
  marginBottom: "0.5rem",
};

const styleSheet = document.styleSheets[0];
styleSheet.insertRule(
  `
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
`,
  styleSheet.cssRules.length
);

const modalOverlayStyle = {
    position: "fixed",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: "rgba(0, 0, 0, 0.3)",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    zIndex: 1000,
  };
  
  const modalContentStyle = {
    backgroundColor: "#fff",
    padding: "2rem",
    borderRadius: "0.75rem",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    maxWidth: "400px",
    width: "90%",
    textAlign: "center",
  };
  
  const tripButtonStyle = {
    margin: "0.5rem",
    padding: "0.75rem 1.5rem",
    backgroundColor: "#4b999e",
    color: "#fff",
    fontSize: "1rem",
    fontWeight: "bold",
    border: "none",
    borderRadius: "0.5rem",
    cursor: "pointer",
    transition: "transform 0.2s ease-in-out",
  };
  
  styleSheet.insertRule(
    `
@keyframes ripple {
  0% {
    transform: scale(0, 0);
    opacity: 0.5;
  }
  100% {
    transform: scale(100, 100);
    opacity: 0;
  }
}
`,
    styleSheet.cssRules.length
  );
  