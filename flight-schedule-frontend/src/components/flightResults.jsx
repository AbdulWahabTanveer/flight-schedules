export default function FlightResults({ flights, bestFlight }) {
  if (!flights.length) return <p className="text-muted mt-3">No flights found.</p>;
console.log("bestFare===>",bestFlight)
  return (
    <div className="mt-4">
      {/* Best Flight */}
      {bestFlight && (
        <div className="mb-4">
          <h5 className="mb-3">Best Available Flight</h5>
          <li
            className="list-group-item d-flex justify-content-between align-items-center py-3 shadow-sm rounded"
          >
            <div>
              <h6 className="mb-1 fw-semibold">
                ✈️ {bestFlight.cityFrom} → {bestFlight.cityTo}
              </h6>
              <small className="text-muted">
                Distance: {bestFlight.distance?.toLocaleString()} km
              </small>
              <br />
              <small className="text-muted">
                Price Per Km: {bestFlight.pricePerKm}
              </small>
            </div>

            <div className="text-end">
              <span className="badge bg-primary fs-6">
                Total Price: ${bestFlight.bestFare?.toFixed(2)}
              </span>
            </div>
          </li>
        </div>
      )}

      {/* All Flights */}
      <h5 className="mb-3">Available Flights</h5>
      <ul className="list-group shadow-sm rounded">
        {flights.map((f, i) => (
          <li
            key={i}
            className="list-group-item d-flex justify-content-between align-items-center py-3"
          >
            <div>
              <h6 className="mb-1 fw-semibold">
                ✈️ {f.cityFrom} → {f.cityTo}
              </h6>
              <small className="text-muted">
                Distance: {f.distance?.toLocaleString()} km
              </small>
              <br />
              <small className="text-muted">
                Price Per Km: ${f.pricePerKm?.toFixed(2)}
              </small>
            </div>

            <div className="text-end">
              <span className="badge bg-primary fs-6">
                Total Price: ${f.price?.toFixed(2)}
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
