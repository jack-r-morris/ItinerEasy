require("dotenv").config();
const express = require("express");
const cors = require("cors");
const path = require("path");
const OpenAI = require("openai");
const { searchCity, getHotels, getFlights } = require('./amadeus');

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Set up OpenAI
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// API route for a quick test
app.get("/api/hello", (req, res) => {
  res.json({ message: "Hello from Express!" });
});

// 1. Generate 3–5 personalized this-or-that questions
app.post("/api/ai-questions", async (req, res) => {
  const { answers } = req.body;

  const prompt = `
You are helping someone pick a vacation spot. Based on their preferences so far (${answers.join(
    ", "
  )}), generate 3 to 5 short "this-or-that" style questions to narrow it down.

Each question should be an object with a 'q' field for the question and an 'options' array with two choices.

Return ONLY a JSON array, like this:
[
  { "q": "Mountains or desert?", "options": ["Mountains", "Desert"] }
]
  `;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });

    const json = JSON.parse(completion.choices[0].message.content.trim());
    res.json({ questions: json });
  } catch (error) {
    console.error("Error generating questions:", error.message);
    res.status(500).json({ error: "Failed to generate follow-up questions" });
  }
});

// 2. Generate final destination from all answers
app.post("/api/vacation-destination", async (req, res) => {
  const { answers, preferences } = req.body;

  const prompt = `
Given these vacation preferences: ${answers.join(
    ", "
  )}, suggest ONE ideal vacation destination (and the corresponding IATA code for the destination airport) that matches the vibe, also keeping in mind the user's preferences (if any): ${preferences}.

Return only a JSON object like:
{ "destination": "Barcelona", "iata": "BCN" }

Do NOT include anything else.
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });

    const content = completion.choices[0].message.content.trim();

    let destination = "Somewhere awesome!";
    let iata = "";
    try {
      const parsed = JSON.parse(content);
      if (parsed.destination) {
        destination = parsed.destination;
      } else {
        console.warn(
          "Parsed response did not contain 'destination' field:",
          parsed
        );
      }

      if (parsed.iata) {
        iata = parsed.iata;
      } else {
        console.warn(
          "Parsed response did not contain 'iata' field:",
          parsed
        );
      }
    } catch (parseError) {
      console.warn("Failed to parse OpenAI response:", content);
    }

    res.json({ destination, iata });
  } catch (error) {
    console.error("Error generating destination:", error.message);
    res.status(500).json({ error: "Failed to generate destination" });
  }
});

// 3. Generate itinerary activities based on destination
app.post("/api/itinerary-activities", async (req, res) => {
  const { destination, days, preferences } = req.body;

  const prompt = `
You are a travel expert. Suggest one specific and fun activity per day for a ${days}-day trip to ${destination}, also keeping in mind the user's preferences (if any): ${preferences}.
For each activity, provide a rough price range in USD based on general knowledge, but make it clear these are approximate estimates.
Return the result as a JSON array of ${days} objects, like:
[
  { 
    "day": "Day 1", 
    "activity": "Visit the Eiffel Tower",
    "price": "25-35",
    "priceNote": "Adult admission price, may vary by season"
  },
  ...
]
Do NOT include anything besides the JSON array.
`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-3.5-turbo",
      messages: [{ role: "user", content: prompt }],
    });

    const content = completion.choices[0].message.content.trim();
    const activities = JSON.parse(content);
    res.json({ 
      activities,
      disclaimer: "Price estimates are approximate and may vary based on season, availability, and other factors. Please verify current prices before booking."
    });
  } catch (error) {
    console.error("Error generating itinerary:", error.message);
    res.status(500).json({ error: "Failed to generate itinerary activities" });
  }
});

// Hotels endpoint
app.post("/api/hotels", async (req, res) => {
  const { destination, checkInDate, checkOutDate } = req.body;

  try {
    const hotels = await getHotels(destination, checkInDate, checkOutDate);
    res.status(200).json({ hotels });
  } catch (err) {
    console.error("Hotel API error:", err);
    res.status(500).json({ error: 'Failed to fetch hotels' });
  }
});

// Flights endpoint
app.post("/api/flights", async (req, res) => {
  const { origin, destination, departureDate, returnDate } = req.body;

  try {
    const flights = await getFlights(origin, destination, departureDate, returnDate);
    res.status(200).json({ flights });
  } catch (err) {
    console.error("Flight API error:", err);
    res.status(500).json({ error: 'Failed to fetch flights' });
  }
});

// Serve static files from React app
/*
app.use(express.static(path.join(__dirname, "../client/dist")));

app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/dist/index.html"));
});
*/

// Add a catch-all route for API requests
app.get("*", (req, res) => {
  res.status(404).json({ error: "Not found" });
});

app.listen(PORT, () => {
  console.log(`Server listening on port ${PORT}`);
});
