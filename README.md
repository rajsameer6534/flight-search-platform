# SkyMatrix: Next-Gen Flight Search & Multi-Origin Comparison Platform

SkyMatrix is a production-grade, full-stack flight meta-search and group itinerary comparison engine inspired by Skyscanner, Google Flights, and meet.flights. It incorporates high-concurrency multi-origin search algorithms, dynamic multi-city leg routing, conversational Agentic AI search, 2-tier caching, rate limiting, and circuit breaker resilience.

---

## 🌟 Key Features

### 1. Multi-Origin to One Destination Group Comparison (Flagship)
- Concurrently queries flight routes from multiple starting cities (*e.g., Ranchi, Jharsuguda, Bhubaneswar &rarr; Pune*).
- Displays side-by-side fare cards, lowest price badges, and origin-specific flight option tabs.
- Calculates **Total Combined Group Fare**, **Average Fare per Person**, and **Fair-Share Split**.
- **Open-Destination "Meet in the Middle" Explorer**: Evaluates alternative meeting destinations (*Goa, Mumbai, Delhi, Bengaluru, Dubai*) and ranks them by group affordability and average flight duration.

### 2. Standard Search Journeys
- **One-Way & Round-Trip**: Live direct and connecting flight discovery with stop counts, layover hubs, baggage allowances, CO₂ emissions, and quality scores.
- **Multi-City Routing**: Dynamic leg builder supporting up to 6 custom destinations with layover validation and cross-leg pricing optimization.

### 3. Agentic "Savvy AI" Flight Assistant
- Natural language query interpreter translating unstructured requests (e.g., *"Find flights for 3 friends traveling from Delhi, Mumbai, and Bangalore to meet in Goa in late November in business class under ₹25,000"*) into structured searches with instant execution.

### 4. Dynamic Filters & Sorting
- **Stops**: Non-stop, 1 Stop, 2+ Stops.
- **Time Quadrants**: Early Morning (<6 AM), Morning (6 AM–12 PM), Afternoon (12 PM–6 PM), Evening (>6 PM).
- **Airlines**: Filter by Air India, IndiGo, Akasa Air, SpiceJet, Vistara, Emirates, British Airways, Singapore Airlines, etc.
- **Price Range**: Dynamic price slider with real-time budget bounds.
- **Sorting**: Cheapest First, Fastest Duration, Best Quality Score, Earliest Departure.

### 5. Multi-Currency Support
- Real-time conversion across INR (₹), USD ($), EUR (€), GBP (£), AED (د.إ), SGD (S$), CAD (CA$), and AUD (AU$).

### 6. 14-Day Price Trends & Predictive AI
- Visualized historical and forecasted price fluctuations with clear buy-or-wait recommendations and expected percentage changes.

### 7. Skyscanner-Style Affiliate Booking Redirect
- Zero-markup partner booking simulation with detailed fare breakdown (Base Fare + Taxes & Fees), baggage rules, and referral tracking.

### 8. Enterprise Multi-Tier Caching & Resilience
- **L1 In-Memory LRU Cache**: Fast hot-route retrieval (<5ms response).
- **L2 Distributed Redis Cache**: Configurable TTL cache for scalable multi-instance deployments.
- **Circuit Breaker**: Fast-failing and graceful degradation when external providers timeout.
- **Token Bucket Rate Limiter**: Configurable per-IP request throttling.
- **System Observability**: Real-time health, cache hit-ratios, and latency metrics.

---

## 🛠️ Tech Stack & Architecture

```
[ Frontend: Next.js 14 / React 18 / Tailwind CSS / Lucide Icons ]
                            │
                       (REST / JSON)
                            │
[ Backend: Node.js / Express / TypeScript / Zod ]
  ├── Search Controller & Multi-Origin Compare Controller
  ├── Flight Engine (Haversine Distance, Realistic Pricing, Route Stitching)
  ├── Savvy AI Natural Language Parser
  ├── L1 Memory LRU Cache + L2 Redis Cache
  ├── Circuit Breaker & Rate Limiter Middlewares
  └── Analytics & Price Alerts Service
```

---

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ (tested on Node v24)
- npm 9+

### 1. Start the Backend API
```bash
cd backend
npm install
npm run dev
# Backend runs at http://localhost:5000
```

### 2. Start the Frontend UI
```bash
cd frontend
npm install
npm run dev
# Frontend runs at http://localhost:3000
```

---

## 🧪 Running Automated Tests

To run the full suite of unit and integration tests:

```bash
cd backend
npm test
```

Test Coverage includes:
- Single-leg & Round-trip searches
- Multi-city leg builder and routing
- Multi-origin concurrent comparison algorithms & meeting hub calculations
- L1/L2 cache hit speedups and metrics
- Savvy AI natural language parsing & automatic execution

---

## 🐳 Docker Deployment

To launch the complete platform (Frontend + Backend + Redis) with Docker Compose:

```bash
docker-compose up --build
```

Access the application at `http://localhost:3000`.

---

## 📖 API Documentation

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/search` | One-way and Round-trip flight search |
| `POST` | `/api/multicity_search` | Multi-city itinerary search (2–6 legs) |
| `POST` | `/api/multiorigin_search` | Multi-origin group comparison |
| `POST` | `/api/ai/savvy_search` | Natural language flight parsing & execution |
| `GET` | `/api/airports` | Autocomplete airport dataset lookup |
| `GET` | `/api/trends` | 14-day price trend history & predictions |
| `POST` | `/api/alerts` | Create price drop alert subscription |
| `GET` | `/api/metrics` | Observability metrics (Cache hits, Memory, Uptime) |
| `GET` | `/api/health` | Healthcheck endpoint |

---

## 📄 License
MIT License
