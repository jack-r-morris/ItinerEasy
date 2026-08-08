// import { useState, useEffect } from "react";
// import { supabase } from "../supabase";
// import { useNavigate } from "react-router-dom";

// import { AlertCircle, Check } from "lucide-react";

// const SectionCard = ({
//   icon,
//   title,
//   description,
//   children,
//   onSave,
//   saveText,
//   isSaved,
// }) => {
//   return (
//     <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-200 w-full">
//       <div className="flex items-center mb-2">
//         {icon && <div className="mr-2">{icon}</div>}
//         <h2 className="text-lg font-semibold text-gray-800">{title}</h2>
//       </div>
//       <p className="text-sm text-gray-500 mb-4">{description}</p>

//       {children}

//       <div className="mt-4 flex items-center space-x-2">
//         <button
//           onClick={onSave}
//           className="bg-teal-600 hover:bg-teal-700 text-white text-sm font-medium py-2 px-4 rounded-lg transition"
//         >
//           {saveText}
//         </button>
//         {isSaved && (
//           <span className="text-green-600 text-sm">✔ Saved successfully</span>
//         )}
//       </div>
//     </div>
//   );
// };

// export default function MyProfile() {
//   const [showModal, setShowModal] = useState(false);
//   const [modalContent, setModalContent] = useState("");
//   const navigate = useNavigate();
//   const [preferences, setPreferences] = useState("");
//   const [loadingPreferences, setLoadingPreferences] = useState(true);
//   const [origin, setOrigin] = useState("");
//   const [loadingOrigin, setLoadingOrigin] = useState(true);

//   const [allergies, setAllergies] = useState("");
//   const [loadingAllergies, setLoadingAllergies] = useState(true);

//   useEffect(() => {
//     const fetchProfile = async () => {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();
//       const { data, error } = await supabase
//         .from("profiles")
//         .select("preferences, origin, allergies")
//         .eq("id", user.id)
//         .single();

//       if (!error && data) {
//         if (data.preferences) setPreferences(data.preferences);
//         if (data.origin) setOrigin(data.origin);
//         if (data.allergies) setAllergies(data.allergies);
//       }
//       setLoadingPreferences(false);
//       setLoadingOrigin(false);
//       setLoadingPreferences(false);
//       setLoadingOrigin(false);
//       setLoadingAllergies(false);
//     };
//     fetchProfile();
//   }, []);

//   const handleSavePreferences = async () => {
//     try {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();

//       const { error } = await supabase
//         .from("profiles")
//         .upsert({ id: user.id, preferences, allergies });

//       if (error) throw error;

//       setModalContent("Preferences and allergies saved successfully!");
//       setShowModal(true);
//     } catch (error) {
//       console.error("Error saving preferences:", error.message);
//       setModalContent("Failed to save preferences. Please try again.");
//       setShowModal(true);
//     }
//   };
//   <SectionCard
//     icon={<AlertCircle className="h-5 w-5 text-red-500" />}
//     title="Allergies & Medical Needs"
//     description="Let us know about any allergies or medical considerations for your trips"
//     saveText="Save Allergies"
//     onSave={handleSavePreferences}
//     isSaved={showModal && modalContent.includes("allergies")}
//   >
//     <textarea
//       value={allergies}
//       onChange={(e) => setAllergies(e.target.value)}
//       placeholder="Please list any allergies (e.g., peanuts, shellfish, pollen)..."
//       className="w-full p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-teal-500 focus:border-transparent transition-shadow resize-none h-32"
//     />
//   </SectionCard>;

//   const handleSaveOrigin = async () => {
//     try {
//       const {
//         data: { user },
//       } = await supabase.auth.getUser();

//       const { error } = await supabase
//         .from("profiles")
//         .upsert({ id: user.id, origin });

//       if (error) throw error;

//       setModalContent("Origin saved successfully!");
//       setShowModal(true);
//     } catch (error) {
//       console.error("Error saving origin:", error.message);
//       setModalContent("Failed to save origin. Please try again.");
//       setShowModal(true);
//     }
//   };

//   const openInfoModal = (content) => {
//     setModalContent(content);
//     setShowModal(true);
//   };

//   return (
//     <div
//       style={{
//         padding: "2rem",
//         fontFamily: "'Helvetica Neue', sans-serif",
//         display: "flex",
//         flexDirection: "column",
//         alignItems: "center",
//         maxWidth: "500px",
//         margin: "0 auto",
//       }}
//     >
//       {/* Allergies Input */}
//       <div style={{ width: "100%", marginBottom: "2rem" }}>
//         <label
//           htmlFor="allergies"
//           style={{
//             fontWeight: "bold",
//             display: "block",
//             marginBottom: "0.5rem",
//           }}
//         >
//           ❗ Allergies
//         </label>
//         <textarea
//           id="allergies"
//           rows="3"
//           value={allergies}
//           onChange={(e) => setAllergies(e.target.value)}
//           placeholder="Please list any allergies (e.g., peanuts, shellfish, pollen)..."
//           style={{
//             width: "100%",
//             padding: "1rem",
//             fontSize: "1rem",
//             borderRadius: "0.5rem",
//             border: "1px solid #ccc",
//             marginBottom: "1rem",
//             resize: "vertical",
//           }}
//         />
//         <button
//           style={buttonStyle}
//           onClick={handleSavePreferences} // ✅ this saves both preferences & allergies
//           disabled={loadingAllergies || loadingPreferences}
//         >
//           💾 Save Allergies
//         </button>
//       </div>

//       {/* Vacation Origin Input */}
//       <div style={{ width: "100%", marginBottom: "2rem" }}>
//         <label
//           htmlFor="origin"
//           style={{
//             fontWeight: "bold",
//             display: "block",
//             marginBottom: "0.5rem",
//           }}
//         >
//           ✍️ Travel Origin
//         </label>
//         <textarea
//           id="origin"
//           rows="2"
//           value={origin}
//           onChange={(e) => setOrigin(e.target.value)}
//           placeholder="Please provide the airport code for your travel origin (e.g., 'SFO')."
//           style={{
//             width: "100%",
//             padding: "1rem",
//             fontSize: "1rem",
//             borderRadius: "0.5rem",
//             border: "1px solid #ccc",
//             marginBottom: "1rem",
//             resize: "vertical",
//           }}
//         />
//         <button
//           style={buttonStyle}
//           onClick={handleSaveOrigin}
//           disabled={loadingOrigin}
//         >
//           💾 Save Origin
//         </button>
//       </div>

//       {/* Vacation Preferences Input */}
//       <div style={{ width: "100%", marginBottom: "2rem" }}>
//         <label
//           htmlFor="preferences"
//           style={{
//             fontWeight: "bold",
//             display: "block",
//             marginBottom: "0.5rem",
//           }}
//         >
//           ✍️ Vacation Preferences
//         </label>
//         <textarea
//           id="preferences"
//           rows="2"
//           value={preferences}
//           onChange={(e) => setPreferences(e.target.value)}
//           placeholder="Tell us about your favorite food, activities, restrictions, etc."
//           style={{
//             width: "100%",
//             padding: "1rem",
//             fontSize: "1rem",
//             borderRadius: "0.5rem",
//             border: "1px solid #ccc",
//             marginBottom: "1rem",
//             resize: "vertical",
//           }}
//         />
//         <button
//           style={buttonStyle}
//           onClick={handleSavePreferences}
//           disabled={loadingPreferences}
//         >
//           💾 Save Preferences
//         </button>
//       </div>

//       {/* Return to Homepage */}
//       <button
//         onClick={() => navigate("/")}
//         style={{
//           marginTop: "2rem",
//           padding: "1rem 2rem",
//           fontSize: "1.1rem",
//           fontWeight: "600",
//           border: "none",
//           borderRadius: "0.75rem",
//           backgroundColor: "#4b999e",
//           color: "#fff",
//           cursor: "pointer",
//         }}
//       >
//         🏠 Return to Homepage
//       </button>
//     </div>
//   );
// }

// // Styles
// const buttonStyle = {
//   padding: "0.75rem 1.5rem",
//   backgroundColor: "#4b999e",
//   color: "#fff",
//   border: "none",
//   borderRadius: "0.5rem",
//   cursor: "pointer",
//   fontWeight: "bold",
// };
import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { useNavigate } from "react-router-dom";
import { AlertCircle, MapPin, Heart, Save, Home } from "lucide-react";

export default function MyProfile() {
  const [preferences, setPreferences] = useState("");
  const [origin, setOrigin] = useState("");
  const [allergies, setAllergies] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      const { data, error } = await supabase
        .from("profiles")
        .select("preferences, origin, allergies")
        .eq("id", user.id)
        .single();

      if (!error && data) {
        setPreferences(data.preferences || "");
        setOrigin(data.origin || "");
        setAllergies(data.allergies || "");
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleSave = async (field, value) => {
    const {
      data: { user },
    } = await supabase.auth.getUser();
    const updates = { id: user.id, [field]: value };
    const { error } = await supabase.from("profiles").upsert(updates);
    if (error) console.error("Error updating:", error.message);
  };

  const renderCard = (
    icon,
    title,
    desc,
    field,
    value,
    setValue,
    placeholder
  ) => (
    <div className="profile-card">
      <div className="profile-card-header">
        {icon}
        <div>
          <h2 className="profile-card-title">{title}</h2>
          <p className="profile-card-subtitle">{desc}</p>
        </div>
      </div>
      <textarea
        className="profile-card-input"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
      />
      <button
        className="profile-card-button"
        onClick={() => handleSave(field, value)}
      >
        <Save className="icon-left" />
        Save {title.split(" ")[0]}
      </button>
    </div>
  );

  return (
    <div className="profile-container">
      <div className="profile-header">
        <h1 className="profile-header-title">Welcome to Your Profile</h1>
        <p className="profile-header-subtitle">
          Customize your experience by telling us more about you
        </p>
        <div className="profile-progress-bar">
          <div className="profile-progress-fill" style={{ width: "65%" }} />
        </div>
      </div>

      {renderCard(
        <AlertCircle className="profile-icon" />,
        "Allergies & Medical Needs",
        "Let us know about any allergies or medical considerations for your trips",
        "allergies",
        allergies,
        setAllergies,
        "Please list any allergies (e.g., peanuts, shellfish, pollen)..."
      )}

      {renderCard(
        <MapPin className="profile-icon" />,
        "Travel Origin",
        "Where do you usually start your journeys from?",
        "origin",
        origin,
        setOrigin,
        "Please provide the airport code for your travel origin (e.g., 'SFO')."
      )}

      {renderCard(
        <Heart className="profile-icon" />,
        "Vacation Preferences",
        "Tell us what makes your perfect vacation",
        "preferences",
        preferences,
        setPreferences,
        "Tell us about your favorite food, activities, restrictions, etc."
      )}

      <button className="return-button" onClick={() => navigate("/")}>
        <Home className="icon-left" />
        Return to Homepage
      </button>
    </div>
  );
}
