# Flight Schedule / Flight Optimizer

A Node.js backend application for optimizing flight schedules using the Kiwi.com API. The service fetches flights for given routes and calculates the most efficient flights based on distance and price.

---

## Requirements

- **Node.js** version 22 or higher  
- **npm** or **pnpm** as a package manager

---

## Setup & Installation

1. Navigate to the backend folder:

```bash
cd FLIGHT-SCHEDULE-BACKEND

# install dependencies
npm install
# or
pnpm install

# run test cases
npm test
# or
pnpm test

# run the server
npm start

flight-schedule-backend/
│
├─ server.js               # Entry point of the backend
├─ service/                # Business logic & API integration
│   └─ flightService.js
├─ helpers/                # Utility functions (e.g., haversine, date formatting)
│   └─ utils.js
├─ test/                   # Jest test cases
│   └─ flightService.test.js
├─ package.json
└─ .env.example            # Example environment variables
