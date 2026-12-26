# TripMate Backend (Beginner Friendly)

Tech: Node.js + Express + PostgreSQL

## 1. Requirements
- Node.js 18 or newer (check: `node -v`)
- PostgreSQL installed and running
- Create an empty database named `tripmate` (pgAdmin > right click Databases > Create)

## 2. Setup (only once)
1. Copy `.env.example` and rename the copy to `.env`
2. Open `.env` and set:
   - `DATABASE_URL` -> your postgres username, password and database name
   - `JWT_SECRET` -> any long random text

3. In the terminal, inside this folder:
   ```
   npm install
   ```

## 3. Run
```
npm start
```
You should see: `Database tables are ready` and `Server running on http://localhost:5000`

Tables are created automatically on first run. You do not need to write SQL.

## 4. Quick test (Postman or Thunder Client in VS Code)
| Step | Method | URL | Body (JSON) |
|---|---|---|---|
| Register | POST | /api/auth/register | `{"name":"Ali","email":"ali@test.com","password":"123456"}` |
| Login | POST | /api/auth/login | `{"email":"ali@test.com","password":"123456"}` |
| Create trip | POST | /api/trips | `{"trip_name":"Kyoto","budget":1200}` |
| Get trips | GET | /api/trips | - |
| Add expense | POST | /api/trips/1/expenses | `{"category":"Food","amount":25,"paid_by":"Ali"}` |

For every route except register and login, add this header:
`Authorization: Bearer <token>` (copy the token from the login response).

## 5. All routes
| Module | Routes |
|---|---|
| Auth | POST /api/auth/register, POST /api/auth/login |
| User profile | GET/PUT/DELETE /api/users/me |
| Trips | GET/POST /api/trips, GET/PUT/DELETE /api/trips/:id |
| Destinations | /api/trips/:tripId/destinations (GET, POST, PUT/:id, DELETE/:id) |
| Places | /api/trips/:tripId/places |
| Itinerary | /api/trips/:tripId/itinerary |
| Activities | /api/trips/:tripId/activities |
| Accommodation | /api/trips/:tripId/accommodation |
| Expenses | /api/trips/:tripId/expenses |
| Companions | /api/trips/:tripId/companions |
| Reviews | /api/trips/:tripId/reviews |
| Maps (OpenStreetMap, free) | GET /api/maps/geocode?address=..., GET /api/maps/search?query=... |
| Bookings (flight, car, hotel, ticket, reservation, tour) | /api/trips/:tripId/bookings |
| Plan your tour (budget split) | POST /api/trips/:tripId/plan  body: `{"budget":1000,"days":5,"luxury_level":"standard"}` |
| Recommendations | GET /api/recommendations?days=5&max_budget=800&luxury_level=standard |

## 6. Folder structure
```
src/
  index.js      all routes and the server (start here)
  db.js         database connection
  schema.sql    table definitions (run automatically on start)
```
