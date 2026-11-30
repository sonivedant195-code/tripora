# Tripora 🧭
> **"Stay. Explore. Navigate. Experience."**

Tripora is a modern, production-grade intelligent tourism and travel planning web application built on the MERN stack. It bridges the gap between hotel booking platforms, Google Maps-style geospatial exploration, dynamic travel weather advisories, and automated multi-day itinerary & budget generators.

---

## ✨ Key Features & Capabilities

1. **Destination & Hotel Discovery**:
   - Search stays across top destinations with date, guests, and proximity filtering.
   - Comprehensive hotel profile with photo galleries, room category selectors, amenities badges, and simulated reservation system stored in MongoDB.
2. **Proximity-Based Attraction Engine ("Places Near This Stay")**:
   - Real-time road distance and travel duration calculation between user accommodations and nearby landmarks.
   - Direct shortcuts to detailed attraction profiles and step-by-step turn directions.
3. **Multi-Factor Route Comparison Engine**:
   - Compare the **Recommended Route** against alternative routes (**Route A**, **Route B**, and **Route C**).
   - Intelligently balances physical distance, estimated duration, and live traffic congestion (Low / Medium / High) to recommend the fastest travel time rather than just raw distance.
   - Interactive SVG polyline overlay rendered on Leaflet road network maps.
4. **Live Weather & Smart Meteorological Advisory**:
   - Live integration with the Open-Meteo weather API (zero API key requirement) + OpenWeatherMap fallback.
   - Current temperature, feels-like, humidity, wind velocity, rain probability, sunrise/sunset, and 7-day outlook.
   - **Contextual Activity Recommendations**: Recommends outdoor landmarks and heritage palaces on clear days; highlights indoor museums, shopping malls, and cafes on rainy days.
5. **Interactive Full-Screen City Map (`/map`)**:
   - Custom-themed SVG map pins for Hotels, Historical Landmarks, Dining & Street Food, and Shopping.
   - Interactive preview popup cards with ratings, distances, photos, and direct direction links.
6. **Smart Multi-Day Trip & Budget Planner (`/planner`)**:
   - Generates morning, lunch, afternoon, and evening schedules with travel distances, transit times, weather conditions, and estimated expenses.
   - **Interactive Expense Breakdown**: Built with Recharts donut charts comparing Hotel, Dining, Transit, Sightseeing, and Emergency Buffers against user budget.
   - Save custom itineraries directly to user profiles.
7. **Social Proof & Reviews**:
   - Star rating distribution breakdowns (5-star down to 1-star).
   - Filter by most recent, highest rated, or most helpful.
   - Authenticated review submissions with duplicate prevention.
8. **User Space**:
   - Saved favorites with synchronized backend persistence.
   - Hotel reservation booking management with confirmation codes and cancellations.
   - Travel profile interest selector (Adventure, History, Food, Nature, Shopping, Photography, etc.) that personalizes the attraction recommendation engine.

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS (custom brand palette: Emerald/Teal `#0d9488`, Sky Blue `#0284c7`, Warm Orange `#f97316`)
- **Navigation**: React Router DOM v7
- **Mapping**: Leaflet + React-Leaflet
- **Data Visualization**: Recharts (interactive Pie / Donut charts)
- **Icons**: Lucide React
- **HTTP Client**: Axios with JWT authorization interceptors
- **Animation & Delight**: Canvas Confetti

### Backend
- **Runtime**: Node.js + Express.js
- **Database**: MongoDB with Mongoose ORM
- **Zero-Config In-Memory Engine**: `mongodb-memory-server` (automatically boots an embedded in-memory MongoDB instance if local/cloud MongoDB is not configured)
- **Security & Reliability**: Helmet, CORS, Express Rate Limiting, BCrypt password hashing, JSON Web Tokens (JWT)

---

## 🚀 Quick Start Guide

### 1. Prerequisites
- **Node.js**: v18.0.0 or higher
- **npm**: v9.0.0 or higher

### 2. Install All Dependencies
From the repository root, install dependencies for the root, server, and client:
```bash
# Install root, backend, and frontend packages
npm run install:all
```
*(Or install individually: `npm install` in root, `cd server && npm install`, and `cd client && npm install`)*

### 3. Environment Variables
Copy `.env.example` in both the root and `server/`:
```bash
cp .env.example server/.env
```

Default `.env` configuration:
```env
PORT=5000
NODE_ENV=development

# Database: Leave empty to auto-run embedded zero-config MongoDB
MONGO_URI=mongodb://localhost:27017/tripora

# Security
JWT_SECRET=tripora_super_secret_jwt_key_2026_modern_travel_app

# External API Keys (Optional)
WEATHER_API_KEY=
MAPS_API_KEY=
PLACES_API_KEY=
```

> [!NOTE]
> **Zero-Config Database**: If you do not have a local MongoDB daemon running, Tripora will automatically launch an embedded in-memory database and seed it with demo records!

### 4. Seed the Database
Populate Indore demo hotels, tourist attractions, sample reviews, and test accounts:
```bash
npm run seed
```

**Demo Credentials**:
- **Email**: `demo@tripora.com`
- **Password**: `password123`

### 5. Run Development Servers
Start both the Express backend (`http://localhost:5000`) and the Vite React frontend (`http://localhost:5173`) with a single command:
```bash
npm run dev
```

---

## 🗺️ REST API Endpoints

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register new user with interest preferences | No |
| `POST` | `/api/auth/login` | Authenticate user & return JWT | No |
| `GET` | `/api/auth/me` | Fetch authenticated user profile | Yes |
| `PUT` | `/api/auth/profile` | Update profile info & travel interests | Yes |
| `GET` | `/api/hotels` | Search hotels with filters (price, rating, amenities) | No |
| `GET` | `/api/hotels/:id` | Get hotel details + nearby attractions | No |
| `GET` | `/api/hotels/:id/nearby` | Attractions near hotel with distance & travel time | No |
| `GET` | `/api/places` | Filter attractions by city & category | No |
| `GET` | `/api/places/:id` | Get tourist attraction details & nearby hotels | No |
| `GET` | `/api/places/trending` | Get trending sights based on popularity & reviews | No |
| `GET` | `/api/places/hidden-gems` | Get curated off-the-beaten-path locations | No |
| `GET` | `/api/places/recommendations` | Get personalized recommendations based on interests & weather | Optional |
| `POST` | `/api/routes/compare` | Compare multi-route traffic, distance, and duration | No |
| `GET` | `/api/weather` | Current weather, 7-day forecast & activity advisory | No |
| `POST` | `/api/trips/generate` | Generate multi-day itinerary & budget breakdown | No |
| `POST` | `/api/trips` | Save custom trip to user profile | Yes |
| `GET` | `/api/trips` | List user's upcoming, past, and saved trips | Yes |
| `POST` | `/api/bookings` | Reserve a hotel room (simulated confirmation) | Yes |
| `GET` | `/api/bookings/my` | View user's booked stays | Yes |
| `PUT` | `/api/bookings/:id/cancel` | Cancel hotel booking reservation | Yes |
| `POST` | `/api/favorites/toggle` | Toggle favorite status of a hotel or attraction | Yes |
| `GET` | `/api/favorites` | List all saved places & hotels | Yes |
| `GET` | `/api/reviews/:targetId` | Get reviews, average rating & distribution bars | No |
| `POST` | `/api/reviews` | Submit a verified review | Yes |

---

## 📱 Responsive Testing
Tripora has been designed and verified for:
- **Mobile** (`375px`): Single-column cards, bottom-friendly buttons, hamburger navigation menu.
- **Tablet** (`768px`): Two-column responsive grid, collapsible controls.
- **Desktop** (`1024px` - `1440px`): Full navigation bar, dual-column timeline and budget chart views, full-screen map interfaces.

---

## 📄 License
MIT License. Built for modern travelers.
