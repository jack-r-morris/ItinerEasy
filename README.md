# ItinerEasy

**AI-assisted collaborative travel planning**

ItinerEasy is a travel planning application designed to make group vacation planning more coordinated, personalized, and collaborative.

The platform combines destination discovery, travel preferences, budget planning, flights, hotels, activities, mood boards, and shared trip planning into a single experience.

This project was developed as a five-person Stanford team project.

![ItinerEasy Home](docs/screenshots/01-home.png)

---

## Vacation Picker

My primary product contribution to ItinerEasy was the **Vacation Picker**, an adaptive travel recommendation experience that helps users discover destinations based on their preferences, budget, and travel dates.

The flow begins with broad preference questions such as weather, travel style, domestic vs. international travel, and nature vs. city destinations.

![Vacation Picker](docs/screenshots/02-vacation-picker.png)

Instead of relying entirely on a fixed questionnaire, the application uses AI to generate additional questions based on the user's previous answers.

For example, a traveler interested in a warm, active, domestic, nature-focused vacation might receive more specific follow-up questions designed to progressively narrow the recommendation.

![Adaptive Question](docs/screenshots/03-adaptive-question.png)

The completed preference profile is then combined with:

- Travel dates
- Total trip budget
- Budget allocation across flights, hotels, activities, food, and transportation
- Initial travel preferences
- Dynamically generated follow-up answers

The system uses this information to recommend a specific destination and surface relevant flight and hotel options.

![Vacation Results](docs/screenshots/04-results.png)

---

## Product Overview

Beyond destination discovery, the full ItinerEasy product was designed around collaborative group travel planning.

The original application supported experiences including:

- Creating and managing shared trips
- Inviting friends to collaborate on trips
- Adding recommended destinations to a trip
- Saving selected flights and hotels
- Planning activities
- Creating trip mood boards
- Managing travel preferences and trip details
- Persisting shared trip data across users

The goal was to bring the different stages of group vacation planning into one shared experience rather than requiring groups to coordinate across multiple travel sites, messaging apps, and planning tools.

---

## My Contributions

My two primary areas of ownership were the **Vacation Picker** and the project's **Supabase backend infrastructure**.

### Vacation Picker & Recommendation Experience

I designed and developed the Vacation Picker experience, including:

- Designing the Vacation Picker interface and interaction flow
- Building the initial preference-question system
- Creating the adaptive follow-up question experience
- Integrating OpenAI to generate context-aware questions based on previous answers
- Combining user preferences, travel dates, total budget, and budget allocations into the recommendation flow
- Building the destination recommendation logic
- Connecting recommended destinations to flight and hotel search experiences
- Managing frontend state throughout the multi-step recommendation workflow
- Designing the end-to-end experience from broad travel preferences to an actionable destination recommendation

### Supabase Backend & Data Infrastructure

I was also responsible for setting up and integrating **Supabase across the project**.

My work included:

- Configuring the project's Supabase backend
- Setting up authentication and user account infrastructure
- Designing and connecting the application's persistent data layer
- Integrating user profiles and preferences
- Supporting creation, retrieval, and updating of shared trip data
- Connecting frontend components to Supabase reads and writes
- Setting up Supabase Storage for user-uploaded trip and mood board assets
- Building the infrastructure used by collaborative trip-planning features across the application

This gave me experience working across both the product-facing interface and the backend systems required to support a multi-user application.

Overall, my work on ItinerEasy combined **product design, full-stack engineering, AI integration, data infrastructure, and user-experience design**.

---

## How the Recommendation Flow Works

```text
Initial Preferences
        ↓
Adaptive AI Questions
        ↓
Budget + Date Context
        ↓
Destination Recommendation
        ↓
Flight + Hotel Options
```

The goal was to progressively narrow a broad request such as:

> "I want somewhere warm and adventurous"

into a specific, actionable travel recommendation based on the user's constraints and preferences.

---

## Architecture

At a high level, ItinerEasy used a React frontend connected to an Express backend and Supabase data infrastructure.

```text
React / Vite Frontend
        │
        ├── Supabase Auth
        ├── Supabase Database
        ├── Supabase Storage
        │
        └── Express API Server
                │
                ├── OpenAI
                │     ├── Adaptive Questions
                │     └── Destination Recommendation
                │
                └── Travel Inventory
                      ├── Flights
                      └── Hotels
```

Supabase handled authentication, persistent application data, user profiles, shared trips, and storage, while the Express server handled external API integrations and AI-powered recommendation requests.

---

## Technologies

### Frontend

- React
- JavaScript
- Vite
- React Router
- react-date-range
- Lucide React

### Backend & Data

- Node.js
- Express
- Supabase
- PostgreSQL
- Supabase Auth
- Supabase Storage

### APIs & Services

- OpenAI API
- Amadeus APIs — original flight and hotel inventory integration

### Development

- Git
- GitHub
- REST APIs
- Responsive UI development

---

## Portfolio Demo

This repository is a **portfolio-safe snapshot** of the original project.

Several changes were made to preserve the core product experience while removing dependencies on private or unavailable infrastructure:

- Authentication is bypassed for the core Vacation Picker demonstration.
- Credentials and connections to the original Supabase project are not included.
- OpenAI credentials must be provided through environment variables.
- The original Amadeus travel inventory integration has been replaced with representative demo flight and hotel data.
- Authentication-dependent collaborative functionality is not enabled in this portfolio version.

The core Vacation Picker remains functional, including:

**Preference collection → adaptive AI questions → budget and date context → destination recommendation → travel results**

The original application additionally supported the collaborative trip-planning functionality described above.

---

## Running Locally

### 1. Install dependencies

From the project root:

```bash
npm install --legacy-peer-deps
```

Then install the frontend dependencies:

```bash
cd client
npm install --legacy-peer-deps
cd ..
```

### 2. Configure environment variables

Copy the example environment file:

```bash
cp .env.example .env
```

Then add your OpenAI API key:

```env
OPENAI_API_KEY=your_openai_api_key_here
```

Supabase environment variables are not required for the core portfolio Vacation Picker experience.

### 3. Start the application

```bash
npm run dev
```

The React frontend will run through Vite while the Express API server runs alongside it.

---

## Team

ItinerEasy was developed collaboratively by:

- Jack Morris
- Jasmine Aikey
- Louis Weisdorf
- Joelle Jung
- Emma Morris

The broader product was a collaborative team effort. This repository specifically highlights my individual ownership of the Vacation Picker experience and Supabase infrastructure while preserving attribution for the team's work across the rest of the application.

---

## Project Status

Archived Stanford academic project, restored and adapted for portfolio demonstration.
