// server.js
import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import { optimizeFlights } from "./service/flightService.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.get("/api/health", (req, res) => {
  res.send("Flight Optimizer API is running ✈️");
});

app.get("/api/flight-optimizer", async (req, res) => {
  try {
    // First check if the URL is properly encoded
    try {
      decodeURIComponent(req.url);
    } catch (e) {
      return res.status(400).json({ error: "Invalid request" });
    }

    const { from, to } = req.query;

    // Check for missing or empty parameters
    if (!from?.trim() || !to?.trim()) {
      return res.status(400).json({ error: "Missing required parameters: from, to" });
    }

    // Validate airport code format (3 uppercase letters)
    const isValidAirportCode = (code) => /^[A-Z]{3}$/.test(code.trim());
    
    // Validate source airport
    // if (!isValidAirportCode(from.trim())) {
    //   return res.status(400).json({ error: "Invalid airport codes" });
    // }

    // Process and validate destinations
    const toCities = Array.isArray(to) ? to : to.split(",");
    const validDestinations = [...new Set(
      toCities
        .map(city => city.trim())
        .filter(city => city) // Remove empty entries
    )];

    // Validate destination airport codes
    // if (validDestinations.length === 0 || !validDestinations.every(isValidAirportCode)) {
    //   return res.status(400).json({ error: "Invalid airport codes" });
    // }

    const result = await optimizeFlights(from.trim(), validDestinations);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Server error", details: error.message });
  }
});

app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));

export default app; // <-- export app for testing