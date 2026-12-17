# WATCHLY — Movie Watchlist & Review Management

A full-stack web application for tracking films, dramas, and TV series—supporting watchlists, watch status transitions, personal ratings and reviews, favorites, watch history, search/filtering, and viewing analytics.

---

## Tech Stack

### Backend (`backend/`)
- **Runtime**: Node.js (ES Modules)
- **Framework**: Express.js
- **Storage**: Local JSON file (`backend/data/movies.json`) with serialized, atomic file writes
- **Middleware & Utilities**: `cors`, `dotenv`, `nodemon`

### Frontend (`frontend/`)
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS v4
- **Routing**: React Router DOM
- **HTTP Client**: Axios
- **Icons & Charts**: Lucide React, Recharts

---

## Project Structure

```text
Watchly/
├── backend/
│   ├── config/          # Environment and safe file path configuration
│   ├── controllers/     # HTTP request/response handlers
│   ├── data/            # Local JSON data store (movies.json)
│   ├── middleware/      # Validation and centralized error handling
│   ├── routes/          # Express route definitions
│   ├── services/        # Business logic & atomic JSON persistence
│   ├── utils/           # AppError, asyncHandler, response helpers
│   ├── app.js           # Express application setup
│   └── server.js        # Server entry point
├── frontend/
│   ├── src/
│   │   ├── api/         # Axios client and API service modules
│   │   ├── components/  # Reusable UI components & MovieForm modal
│   │   ├── context/     # Toast notification provider
│   │   ├── pages/       # Dashboard, AllMovies, Watchlist, WatchedMovies, Favorites, MovieDetails, Statistics
│   │   ├── utils/       # Formatting helpers
│   │   ├── App.jsx      # Layout shell & routes
│   │   └── main.jsx     # React entry point
│   └── index.html
└── README.md
```

---

## Features

- **Movie Management (CRUD)**: Add, view, edit, and delete films, dramas, and TV series.
- **Watchlist Management**: Track `PLANNED` and `WATCHING` titles with quick status transitions.
- **Watch History**: View `WATCHED` titles sorted by completion date with ratings and reviews.
- **Ratings & Reviews**: Rate titles from `1` to `10` and write personal reviews.
- **Favorites**: Bookmark favorite titles and manage them from a dedicated view.
- **Search & Filtering**: Search by title, director, genre, or description; filter by genre, status, release year, and minimum rating; sort by date, rating, release year, title, or runtime.
- **Dashboard & Viewing Statistics**: Summary KPIs plus Recharts visualizations for genre distribution, rating distribution, and monthly viewing activity.

---

## Getting Started

### Prerequisites
- Node.js 18+ and npm

### 1. Run the Backend

```powershell
cd backend
npm install
npm run dev
```

By default, the backend runs on `http://localhost:5000` (configured in `backend/.env`):

```env
PORT=5000
NODE_ENV=development
CORS_ORIGIN=http://localhost:5173
DATA_FILE=./data/movies.json
```

### 2. Run the Frontend

Open a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

By default, the frontend runs on `http://localhost:5173` and connects to `VITE_API_BASE_URL=http://localhost:5000/api` (configured in `frontend/.env`).

To build the frontend for production:

```powershell
cd frontend
npm run build
```

---

## API Endpoints (`/api`)

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/movies` | List/search/filter/sort movies |
| `GET` | `/api/movies/:id` | Get a single movie by ID |
| `POST` | `/api/movies` | Create a new movie |
| `PUT` | `/api/movies/:id` | Update a movie |
| `DELETE` | `/api/movies/:id` | Delete a movie |
| `PATCH` | `/api/movies/:id/status` | Update status (`PLANNED`, `WATCHING`, `WATCHED`) |
| `PATCH` / `PUT` | `/api/movies/:id/review` | Add or update `rating` (1–10) and `review` |
| `DELETE` | `/api/movies/:id/review` | Clear `rating` and `review` |
| `PATCH` | `/api/movies/:id/favorite` | Toggle or set `isFavorite` |
| `GET` | `/api/watchlist` | List `PLANNED` and `WATCHING` movies |
| `POST` | `/api/watchlist` | Add a movie to the watchlist |
| `DELETE` | `/api/watchlist/:id` | Remove a movie from the watchlist |
| `GET` | `/api/favorites` | List favorite movies |
| `GET` | `/api/history` | List `WATCHED` movies sorted by `watchedDate` |
| `GET` | `/api/stats/dashboard` | Dashboard summary statistics |
| `GET` | `/api/stats/viewing` | Detailed viewing analytics |

### Response Format

Success:
```json
{
  "success": true,
  "message": "Operation completed successfully",
  "data": {}
}
```

Error:
```json
{
  "success": false,
  "message": "Something went wrong"
}
```

---

## Movie Data Model

```json
{
  "id": "uuid",
  "title": "string (required)",
  "releaseYear": 2024,
  "genre": "string (required)",
  "duration": 148,
  "director": "string | null",
  "posterUrl": "https://... | null",
  "description": "string | null",
  "status": "PLANNED | WATCHING | WATCHED",
  "rating": 9,
  "review": "string | null",
  "isFavorite": false,
  "addedDate": "ISO-8601 string",
  "watchedDate": "ISO-8601 string | null"
}
```
