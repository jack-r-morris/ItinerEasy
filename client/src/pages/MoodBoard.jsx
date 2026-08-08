/*import { useState } from "react";

const initialImages = [
    { id: 1, src: "/images/cocoa.png" },
    { id: 2, src: "/images/friends.png" },
    { id: 3, src: "/images/sunset.png" },
    { id: 4, src: "/images/laptop.png" },
    { id: 5, src: "/images/sunset.png" },
    { id: 6, src: "/images/flower.png" },
    { id: 7, src: "/images/seashells.png" },
    { id: 8, src: "/images/ocean.png" },
  ];

export default function Moodboard() {
  const [images, setImages] = useState(initialImages);

  const handleImageReplace = (id, file) => {
    const url = URL.createObjectURL(file);
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, src: url } : img))
    );
  };

  const handleClick = (id) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) handleImageReplace(id, file);
    };
    input.click();
  };

  return (
    <div
      style={{
        padding: "2rem",
        minHeight: "100vh",
        background: "#fff",
        fontFamily: "'Helvetica Neue', sans-serif",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem" }}>
        Your Moodboard
      </h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          gap: "1rem",
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >
        {[...Array(9)].map((_, i) => {
          if (i === 4) {
            // center cell
            return (
              <div
                key="travel-text"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Pacifico', cursive",
                  fontSize: "2.5rem",
                  color: "#ec5e4e",
                  background: "#fefefe",
                  borderRadius: "1rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
              >
                Travel
              </div>
            );
          }

          const img = images[i > 4 ? i - 1 : i]; // skip index 4
          return (
            <img
              key={img.id}
              src={img.src}
              alt="Moodboard item"
              onClick={() => handleClick(img.id)}
              style={{
                width: "100%",
                height: "200px",
                objectFit: "cover",
                borderRadius: "1rem",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                cursor: "pointer",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}*/


/*import { useState } from "react";

const initialImages = [
  { id: 1, src: "/images/cocoa.png" },
  { id: 2, src: "/images/friends.png" },
  { id: 3, src: "/images/sunset.png" },
  { id: 4, src: "/images/laptop.png" },
  { id: 5, src: "/images/sunset.png" },
  { id: 6, src: "/images/flower.png" },
  { id: 7, src: "/images/seashells.png" },
  { id: 8, src: "/images/ocean.png" },
];

export default function Moodboard() {
  const [images, setImages] = useState(initialImages);

  const handleImageReplace = (id, file) => {
    const url = URL.createObjectURL(file);
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, src: url } : img))
    );
  };

  const handleClick = (id) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) handleImageReplace(id, file);
    };
    input.click();
  };

  return (
    <div
      style={{
        padding: "2rem",
        background: "#fff",
        minHeight: "100vh",
        fontFamily: "'Helvetica Neue', sans-serif",
      }}
    >
      <h2 style={{ textAlign: "center", marginBottom: "2rem" }}>Your Moodboard</h2>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
          gap: "1rem",
          justifyItems: "center",
        }}
      >
        {images.map((img) => (
          <img
            key={img.id}
            src={img.src}
            onClick={() => handleClick(img.id)}
            alt="Moodboard item"
            style={{
              width: "100%",
              maxWidth: "200px",
              height: "200px",
              objectFit: "cover",
              borderRadius: "1rem",
              boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
              cursor: "pointer",
              transition: "transform 0.2s",
            }}
          />
        ))}
      </div>
    </div>
  );
}*/

import React, { useState } from "react"; // Import React if you're using JSX

const initialImages = [
    { id: 1, src: "/images/cocoa.png" },
    { id: 2, src: "/images/friends.png" },
    { id: 3, src: "/images/sunset.png" },
    { id: 4, src: "/images/laptop.png" },
    { id: 5, src: "/images/sunset.png" },
    { id: 6, src: "/images/flower.png" },
    { id: 7, src: "/images/seashells.png" },
    { id: 8, src: "/images/ocean.png" },
  ];

export default function Moodboard() {
  const [images, setImages] = useState(initialImages);

  const handleImageReplace = (id, file) => {
    // Added cleanup for old blob URLs
    const oldImage = images.find(img => img.id === id);
    if (oldImage && oldImage.src.startsWith("blob:")) {
        URL.revokeObjectURL(oldImage.src);
    }

    const url = URL.createObjectURL(file);
    setImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, src: url } : img))
    );
  };

  const handleClick = (id) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = "image/*";
    input.onchange = (e) => {
      const file = e.target.files[0];
      if (file) handleImageReplace(id, file);
    };
    input.click();
  };

  return (
    <div
      style={{
        padding: "2rem",
        minHeight: "100vh",
        background: "#fff",
        fontFamily: "'Helvetica Neue', sans-serif",
      }}
    >
      {/* --- OBVIOUS CHANGE HERE --- */}
      <h2 style={{ textAlign: "center", marginBottom: "2rem", fontSize: "2rem", color: 'blue' }}>
        Hello! My Moodboard is Working!
      </h2>
      {/* --------------------------- */}


      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(3, 1fr)",
          gridTemplateRows: "repeat(3, 1fr)",
          gap: "1rem",
          maxWidth: "700px",
          margin: "0 auto",
        }}
      >
        {[...Array(9)].map((_, i) => {
          if (i === 4) {
            // center cell
            return (
              <div
                key="travel-text"
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  fontFamily: "'Pacifico', cursive",
                  fontSize: "2.5rem",
                  color: "#ec5e4e",
                  background: "#fefefe",
                  borderRadius: "1rem",
                  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                }}
              >
                Travel
              </div>
            );
          }

          const img = images[i > 4 ? i - 1 : i]; // skip index 4
          return (
            <img
              key={img.id}
              src={img.src}
              alt="Moodboard item"
              onClick={() => handleClick(img.id)}
              style={{
                width: "100%",
                height: "200px",
                objectFit: "cover",
                borderRadius: "1rem",
                boxShadow: "0 4px 12px rgba(0,0,0,0.1)",
                cursor: "pointer",
              }}
            />
          );
        })}
      </div>
    </div>
  );
}
