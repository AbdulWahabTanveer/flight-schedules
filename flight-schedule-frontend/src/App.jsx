import { useState } from "react";
import Header from "./components/Header";
import CustomPagination from "./components/CustomPagination";
import FlightResults from "./components/flightResults"; // We'll display results here
import axios from 'axios';

export default function App() {
  const [results, setResults] = useState([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [bestFlight,setBestFlight]=useState({});
  const perPage = 5;

const handleSearch = async ({ from, to }) => {
  try {
    setLoading(true);
    setError(null);

    // Build query params
    const params = new URLSearchParams({ from, to: to.join(",") }).toString();

    const res = await axios.get(
      `${import.meta.env.VITE_BACKEND_URL}/flight-optimizer?${params}`
    );

    const data = res.data;

    // ✅ Check if results or best flight are missing
    if (!data.results || !data.results.length || !data.bestDestination) {
      throw new Error("No flights or best flight found for the given input.");
    }

    // Set best flight

    setBestFlight({
      cityTo: data.bestDestination,
      bestFare: data.bestFare,
      pricePerKm:data.pricePerKm,
      cityFrom: data.cityFrom,
      distance: data.distance,
    });

    // Set all results
    setResults(data.results);
    setCurrentPage(1);
  } catch (err) {
    console.error("Error fetching flights:", err);
    setError(err.message);
    setResults([]);
    setBestFlight(null); // clear previous best flight if error occurs
  } finally {
    setLoading(false);
  }
};

  // Pagination logic
  const totalPages = Math.ceil(results.length / perPage);
  const displayed = results

  return (
    <div className="container py-5">
      <Header onSearch={handleSearch} />

      <h4 className="mb-3">Flight Results</h4>

      {loading && <p className="mt-4">Loading flights...</p>}
      {error && <p className="text-danger">{error}</p>}
      {!loading && !error && (
        <>
          <FlightResults flights={displayed} bestFlight={bestFlight}/>
          {results.length > perPage && (
            <CustomPagination
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={setCurrentPage}
            />
          )}
        </>
      )}
    </div>
  );
}
