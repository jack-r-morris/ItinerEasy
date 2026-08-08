# ItinerEasy

**AI-assisted collaborative travel planning**

ItinerEasy is a travel planning application designed to make group vacation planning more coordinated, personalized, and collaborative.

The platform combines destination discovery, travel preferences, budget planning, flights, hotels, activities, mood boards, and shared trip planning into a single experience.

This project was developed as a five-person Stanford team project.

---

## Vacation Picker

My primary contribution to ItinerEasy was the **Vacation Picker**, an adaptive travel recommendation experience that helps users discover destinations based on their preferences, budget, and travel dates.

The flow begins with broad preference questions such as weather, travel style, domestic vs. international travel, and nature vs. city destinations.

![Vacation Picker](docs/screenshots/02-vacation-picker.png)

Instead of relying entirely on a fixed questionnaire, the application uses AI to generate additional questions based on the user's previous answers.

For example, a traveler interested in a warm, active, domestic, nature-focused vacation might receive more specific follow-up questions designed to narrow the recommendation.

![Adaptive Question](docs/screenshots/03-adaptive-question.png)

The completed preference profile is then combined with:

- Travel dates
- Total trip budget
- Budget allocation across flights, hotels, activities, food, and transportation
- Initial travel preferences
- Dynamically generated follow-up answers

The system uses this information to recommend a destination and surface relevant travel options.

![Vacation Results](docs/screenshots/04-results.png)

---

## Product Overview

Beyond destination discovery, the full ItinerEasy product was designed around collaborative trip planning.

The original application supported experiences including:

- Creating and managing shared trips
- Adding recommended destinations to a trip
- Saving selected flights and hotels
- Planning activities
- Creating trip mood boards
- Inviting friends and coordinating group travel
- Managing travel preferences and trip details

![ItinerEasy Home](docs/screenshots/01-home.png)

---

## My Contributions

My primary ownership was the Vacation Picker and recommendation experience.

I worked on:

- Designing and developing the Vacation Picker interface
- Building the initial preference-question flow
- Creating the adaptive question experience
- Integrating OpenAI to generate context-aware follow-up questions
- Combining user answers, dates, and budget information into the recommendation flow
- Building destination recommendation logic
- Connecting recommended destinations to flight and hotel search experiences
- Designing the end-to-end interaction from initial preferences through final travel recommendations
- Handling frontend state and navigation throughout the recommendation workflow

This work combined **product design, frontend engineering, AI integration, and user-experience design**.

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