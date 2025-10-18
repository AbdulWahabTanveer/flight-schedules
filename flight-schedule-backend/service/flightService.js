// services/flightService.js
import axios from "axios";
import dotenv from "dotenv";
import { haversineDistance, formatDate } from "../helpers/utils.js";

dotenv.config();

const KIWI_API_URL = process.env.KIWI_API_URL;
const API_KEY = process.env.KIWI_API_KEY;

async function getCityCode(city) {
  console.log("Fetching city code for:", city);
  const res = await axios.get(`${KIWI_API_URL}/locations/query`, {
    headers: { apikey: API_KEY },
    params: { term: city, location_types: "city", limit: 1 },
  });

  const loc = res.data.locations?.[0];
  return loc ? { code: loc.code, lat: parseFloat(loc.location.lat), lon: parseFloat(loc.location.lon) } : null;
}

async function getCheapestFlight(fromCode, toCode) {
  const today = new Date();
  const tomorrow = new Date(today);
  tomorrow.setDate(today.getDate() + 1);

  const res = await axios.get(`${KIWI_API_URL}/v2/search`, {
    headers: { apikey: API_KEY },
    params: {
      fly_from: fromCode.code,
      fly_to: toCode.code,
      date_from: formatDate(today),
      date_to: formatDate(tomorrow),
      one_for_city: 1,
      adults: 1,
      curr: "USD",
      limit: 1,
      sort: "price",
    },
  });

  const flight = res.data.data?.[0];
  if (!flight) return null;

  // Use haversine distance instead of API distance
  const distanceKm = haversineDistance(
    fromCode.lat,
    fromCode.lon,
    toCode.lat,
    toCode.lon
  );

  const { cityFrom, cityTo, price } = flight;
  const pricePerKm = price / distanceKm;

  return { cityFrom, cityTo, price, distance: distanceKm, pricePerKm };
}

export async function optimizeFlights(fromCity, toCities) {
  const fromCode = await getCityCode(fromCity);
  if (!fromCode) return { message: "Invalid departure city" };

  const results = [];

  for (const city of toCities) {
    const toCode = await getCityCode(city);
    if (!toCode) continue;

    const flight = await getCheapestFlight(fromCode, toCode);
    if (flight) results.push(flight);
  }

  if (results.length === 0) return { message: "No flights found." };

  // Pick the best flight based on lowest pricePerKm
  const best = results.reduce((a, b) =>
    a.pricePerKm < b.pricePerKm ? a : b
  );

  return {
    bestDestination: best.cityTo,
    pricePerKm: `$${best.pricePerKm.toFixed(2)}/km`,
    bestFare: best.price,
    cityFrom: best.cityFrom,
    distance: best.distance,
    results,
  };
}
