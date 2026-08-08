/*
 * PORTFOLIO DEMO TRAVEL DATA
 *
 * The original ItinerEasy project used the Amadeus Self-Service APIs
 * to retrieve live flight and hotel inventory.
 *
 * This portfolio-demo branch uses representative travel inventory so
 * the original product experience can still be demonstrated after the
 * external API became unavailable.
 */

function makeFlight({
  origin,
  destination,
  departureDate,
  returnDate,
  airline,
  price,
  outboundDeparture,
  outboundArrival,
  returnDeparture,
  returnArrival,
}) {
  return {
    validatingAirlineCodes: [airline],

    departureDate,
    returnDate,

    price: {
      total: price.toFixed(2),
      currency: "USD",
    },

    itineraries: [
      {
        segments: [
          {
            departure: {
              iataCode: origin,
              at: `${departureDate}T${outboundDeparture}:00`,
            },
            arrival: {
              iataCode: destination,
              at: `${departureDate}T${outboundArrival}:00`,
            },
            carrierCode: airline,
          },
        ],
      },

      {
        segments: [
          {
            departure: {
              iataCode: destination,
              at: `${returnDate}T${returnDeparture}:00`,
            },
            arrival: {
              iataCode: origin,
              at: `${returnDate}T${returnArrival}:00`,
            },
            carrierCode: airline,
          },
        ],
      },
    ],
  };
}


// -----------------------------------------------------
// FLIGHTS
// -----------------------------------------------------

async function getFlights(
  origin,
  destination,
  departureDate,
  returnDate
) {
  return [
    makeFlight({
      origin,
      destination,
      departureDate,
      returnDate,
      airline: "UA",
      price: 287,
      outboundDeparture: "08:15",
      outboundArrival: "10:45",
      returnDeparture: "16:40",
      returnArrival: "19:10",
    }),

    makeFlight({
      origin,
      destination,
      departureDate,
      returnDate,
      airline: "DL",
      price: 314,
      outboundDeparture: "10:30",
      outboundArrival: "13:05",
      returnDeparture: "18:15",
      returnArrival: "20:45",
    }),

    makeFlight({
      origin,
      destination,
      departureDate,
      returnDate,
      airline: "AA",
      price: 336,
      outboundDeparture: "06:50",
      outboundArrival: "09:20",
      returnDeparture: "14:25",
      returnArrival: "17:00",
    }),

    makeFlight({
      origin,
      destination,
      departureDate,
      returnDate,
      airline: "AS",
      price: 359,
      outboundDeparture: "12:10",
      outboundArrival: "14:40",
      returnDeparture: "11:30",
      returnArrival: "14:05",
    }),

    makeFlight({
      origin,
      destination,
      departureDate,
      returnDate,
      airline: "B6",
      price: 391,
      outboundDeparture: "15:25",
      outboundArrival: "17:55",
      returnDeparture: "09:10",
      returnArrival: "11:45",
    }),
  ];
}


// -----------------------------------------------------
// HOTELS
// -----------------------------------------------------

function makeHotel({
  id,
  name,
  price,
  room,
  checkIn,
  checkOut,
}) {
  return {
    hotel: {
      hotelId: id,
      name,
    },

    offers: [
      {
        price: {
          total: price.toFixed(2),
          currency: "USD",
        },

        room: {
          description: {
            text: room,
          },
        },

        checkInDate: checkIn,
        checkOutDate: checkOut,
      },
    ],
  };
}


async function getHotels(destination, checkIn, checkOut) {
  return [
    makeHotel({
      id: `${destination}-001`,
      name: "The Grand City Hotel",
      price: 218,
      room: "Deluxe King Room",
      checkIn,
      checkOut,
    }),

    makeHotel({
      id: `${destination}-002`,
      name: "Harbor House",
      price: 246,
      room: "King Room with City View",
      checkIn,
      checkOut,
    }),

    makeHotel({
      id: `${destination}-003`,
      name: "The Meridian",
      price: 279,
      room: "Premium Queen Room",
      checkIn,
      checkOut,
    }),

    makeHotel({
      id: `${destination}-004`,
      name: "Park & Main",
      price: 315,
      room: "Executive King Suite",
      checkIn,
      checkOut,
    }),

    makeHotel({
      id: `${destination}-005`,
      name: "The Regent",
      price: 354,
      room: "Luxury King Room",
      checkIn,
      checkOut,
    }),
  ];
}


module.exports = {
  getHotels,
  getFlights,
};