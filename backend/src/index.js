// TripMate backend - simple version. All routes are in this one file.
require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- Helper functions ----------

// Runs an async route. If something breaks, it sends an error message.
function route(fn) {
  return (req, res) => {
    fn(req, res).catch((err) => {
      console.error(err);
      res.status(500).json({ error: err.message });
    });
  };
}

// Checks the login token. Frontend must send: Authorization: Bearer <token>
function requireLogin(req, res, next) {
  const token = (req.headers.authorization || '').replace('Bearer ', '');
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // { id, email }
    next();
  } catch (err) {
    res.status(401).json({ error: 'Please login first' });
  }
}

// Returns true if this trip belongs to the logged-in user
async function isMyTrip(userId, tripId) {
  const r = await pool.query('SELECT id FROM trips WHERE id = $1 AND user_id = $2', [tripId, userId]);
  return r.rowCount > 0;
}

function makeToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
}

// ---------- Website ----------
// Set in the single-image build, where this server also serves the frontend.
if (process.env.FRONTEND_DIR) app.use(express.static(process.env.FRONTEND_DIR));

// ---------- Home ----------
app.get('/', (req, res) => res.json({ message: 'TripMate API is running' }));

// ---------- Register and login ----------

// POST /api/auth/register  body: { name, email, password, phone }
app.post('/api/auth/register', route(async (req, res) => {
  const { name, email, password, phone } = req.body;
  if (!name || !email || !password) {
    return res.status(400).json({ error: 'name, email and password are required' });
  }
  const hash = await bcrypt.hash(password, 10);
  const r = await pool.query(
    'INSERT INTO users (name, email, password_hash, phone) VALUES ($1, $2, $3, $4) RETURNING id, name, email, phone',
    [name, email, hash, phone || null]
  );
  res.status(201).json({ token: makeToken(r.rows[0]), user: r.rows[0] });
}));

// POST /api/auth/login  body: { email, password }
app.post('/api/auth/login', route(async (req, res) => {
  const { email, password } = req.body;
  const r = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
  const user = r.rows[0];
  if (!user || !(await bcrypt.compare(password || '', user.password_hash))) {
    return res.status(401).json({ error: 'Wrong email or password' });
  }
  res.json({ token: makeToken(user), user: { id: user.id, name: user.name, email: user.email } });
}));

// ---------- User profile ----------

app.get('/api/users/me', requireLogin, route(async (req, res) => {
  const r = await pool.query('SELECT id, name, email, phone, city, about, profile_picture_url FROM users WHERE id = $1', [req.user.id]);
  res.json(r.rows[0]);
}));

app.put('/api/users/me', requireLogin, route(async (req, res) => {
  const { name, phone, city, about, profile_picture_url } = req.body;
  const r = await pool.query(
    `UPDATE users SET name = COALESCE($1, name), phone = COALESCE($2, phone),
     city = COALESCE($3, city), about = COALESCE($4, about),
     profile_picture_url = COALESCE($5, profile_picture_url)
     WHERE id = $6 RETURNING id, name, email, phone, city, about, profile_picture_url`,
    [name ?? null, phone ?? null, city ?? null, about ?? null, profile_picture_url ?? null, req.user.id]
  );
  res.json(r.rows[0]);
}));

app.delete('/api/users/me', requireLogin, route(async (req, res) => {
  await pool.query('DELETE FROM users WHERE id = $1', [req.user.id]);
  res.json({ message: 'Your account is deleted' });
}));

// ---------- Trips ----------

app.get('/api/trips', requireLogin, route(async (req, res) => {
  const r = await pool.query('SELECT * FROM trips WHERE user_id = $1 ORDER BY start_date', [req.user.id]);
  res.json(r.rows);
}));

app.post('/api/trips', requireLogin, route(async (req, res) => {
  const { trip_name, destination, description, start_date, end_date, budget } = req.body;
  const r = await pool.query(
    `INSERT INTO trips (user_id, trip_name, destination, description, start_date, end_date, budget)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
    [req.user.id, trip_name, destination ?? null, description ?? null, start_date ?? null, end_date ?? null, budget ?? null]
  );
  res.status(201).json(r.rows[0]);
}));

app.get('/api/trips/:id', requireLogin, route(async (req, res) => {
  const r = await pool.query('SELECT * FROM trips WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'Trip not found' });
  res.json(r.rows[0]);
}));

app.put('/api/trips/:id', requireLogin, route(async (req, res) => {
  const b = req.body;
  const r = await pool.query(
    `UPDATE trips SET trip_name = COALESCE($1, trip_name), description = COALESCE($2, description),
     start_date = COALESCE($3, start_date), end_date = COALESCE($4, end_date),
     budget = COALESCE($5, budget), is_completed = COALESCE($6, is_completed),
     destination = COALESCE($7, destination)
     WHERE id = $8 AND user_id = $9 RETURNING *`,
    [b.trip_name ?? null, b.description ?? null, b.start_date ?? null, b.end_date ?? null,
     b.budget ?? null, b.is_completed ?? null, b.destination ?? null, req.params.id, req.user.id]
  );
  if (r.rowCount === 0) return res.status(404).json({ error: 'Trip not found' });
  res.json(r.rows[0]);
}));

app.delete('/api/trips/:id', requireLogin, route(async (req, res) => {
  const r = await pool.query('DELETE FROM trips WHERE id = $1 AND user_id = $2', [req.params.id, req.user.id]);
  if (r.rowCount === 0) return res.status(404).json({ error: 'Trip not found' });
  res.json({ message: 'Trip deleted' });
}));

// ---------- Items inside a trip (destinations, expenses, etc.) ----------
// This function makes 4 routes for one table: list, add, update, delete.
// urlName = the part of the URL, table = the database table,
// fields = the columns the user can send, addUserId = true for reviews
function tripItems(urlName, table, fields, addUserId = false) {
  const base = `/api/trips/:tripId/${urlName}`;

  // GET list
  app.get(base, requireLogin, route(async (req, res) => {
    if (!(await isMyTrip(req.user.id, req.params.tripId))) return res.status(404).json({ error: 'Trip not found' });
    const r = await pool.query(`SELECT * FROM ${table} WHERE trip_id = $1 ORDER BY id`, [req.params.tripId]);
    res.json(r.rows);
  }));

  // POST add
  app.post(base, requireLogin, route(async (req, res) => {
    if (!(await isMyTrip(req.user.id, req.params.tripId))) return res.status(404).json({ error: 'Trip not found' });
    const cols = ['trip_id', ...fields];
    const values = [req.params.tripId, ...fields.map((f) => req.body[f] ?? null)];
    if (addUserId) {
      cols.push('user_id');
      values.push(req.user.id);
    }
    const marks = cols.map((_, i) => `$${i + 1}`).join(', ');
    const r = await pool.query(`INSERT INTO ${table} (${cols.join(', ')}) VALUES (${marks}) RETURNING *`, values);
    res.status(201).json(r.rows[0]);
  }));

  // PUT update one item
  app.put(`${base}/:id`, requireLogin, route(async (req, res) => {
    if (!(await isMyTrip(req.user.id, req.params.tripId))) return res.status(404).json({ error: 'Trip not found' });
    const sets = fields.map((f, i) => `${f} = COALESCE($${i + 1}, ${f})`).join(', ');
    const values = fields.map((f) => req.body[f] ?? null);
    values.push(req.params.id, req.params.tripId);
    const r = await pool.query(
      `UPDATE ${table} SET ${sets} WHERE id = $${fields.length + 1} AND trip_id = $${fields.length + 2} RETURNING *`,
      values
    );
    if (r.rowCount === 0) return res.status(404).json({ error: 'Item not found' });
    res.json(r.rows[0]);
  }));

  // DELETE one item
  app.delete(`${base}/:id`, requireLogin, route(async (req, res) => {
    if (!(await isMyTrip(req.user.id, req.params.tripId))) return res.status(404).json({ error: 'Trip not found' });
    const r = await pool.query(`DELETE FROM ${table} WHERE id = $1 AND trip_id = $2`, [req.params.id, req.params.tripId]);
    if (r.rowCount === 0) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Deleted' });
  }));
}

tripItems('destinations', 'destinations', ['name', 'location', 'latitude', 'longitude', 'start_date', 'end_date', 'estimated_budget']);
tripItems('places', 'places', ['destination_id', 'name', 'place_type', 'latitude', 'longitude', 'opening_hours', 'contact_info']);
tripItems('itinerary', 'itinerary_items', ['item_date', 'notes']);
tripItems('activities', 'activities', ['itinerary_id', 'name', 'start_time', 'end_time', 'estimated_cost']);
tripItems('accommodation', 'accommodations', ['name', 'check_in', 'check_out', 'cost_per_night', 'booking_reference']);
tripItems('expenses', 'expenses', ['category', 'amount', 'currency', 'paid_by', 'expense_date']);
tripItems('companions', 'companions', ['name', 'email', 'phone', 'role']);
tripItems('reviews', 'reviews', ['destination_id', 'rating', 'review_text'], true);
tripItems('bookings', 'bookings', ['booking_type', 'title', 'provider', 'cost', 'booking_date', 'reference_code']);

// ---------- Plan your tour (budget split) ----------
// POST /api/trips/:tripId/plan  body: { budget, days, luxury_level }
const SPLIT = {
  budget:   { hotel: 35, food: 25, transport: 20, activities: 15, others: 5 },
  standard: { hotel: 40, food: 20, transport: 15, activities: 20, others: 5 },
  luxury:   { hotel: 50, food: 20, transport: 15, activities: 12, others: 3 }
};

app.post('/api/trips/:tripId/plan', requireLogin, route(async (req, res) => {
  if (!(await isMyTrip(req.user.id, req.params.tripId))) return res.status(404).json({ error: 'Trip not found' });

  const budget = Number(req.body.budget);
  const days = parseInt(req.body.days, 10);
  const level = req.body.luxury_level || 'standard';

  if (!(budget > 0)) return res.status(400).json({ error: 'budget must be a positive number' });
  if (!(days > 0)) return res.status(400).json({ error: 'days must be a positive number' });
  if (!SPLIT[level]) return res.status(400).json({ error: 'luxury_level must be budget, standard or luxury' });

  const breakdown = {};
  for (const [category, percent] of Object.entries(SPLIT[level])) {
    const amount = Math.round((budget * percent) / 100);
    breakdown[category] = { amount, per_day: Math.round(amount / days) };
  }

  await pool.query('UPDATE trips SET budget = $1 WHERE id = $2', [budget, req.params.tripId]);
  res.json({ total_budget: budget, days, luxury_level: level, per_day_budget: Math.round(budget / days), breakdown });
}));

// ---------- Recommendations (sample list, no AI) ----------
// GET /api/recommendations?days=5&max_budget=800&luxury_level=standard
const DESTINATIONS = [
  { name: 'Hunza Valley, Pakistan', luxury_level: 'budget',   cost_per_day: 60 },
  { name: 'Swat, Pakistan',         luxury_level: 'budget',   cost_per_day: 50 },
  { name: 'Kyoto, Japan',           luxury_level: 'standard', cost_per_day: 120 },
  { name: 'Banff, Canada',          luxury_level: 'standard', cost_per_day: 150 },
  { name: 'Santorini, Greece',      luxury_level: 'luxury',   cost_per_day: 250 },
  { name: 'Amalfi Coast, Italy',    luxury_level: 'luxury',   cost_per_day: 230 }
];

app.get('/api/recommendations', requireLogin, (req, res) => {
  const days = parseInt(req.query.days, 10) || 1;
  const maxBudget = Number(req.query.max_budget) || Infinity;
  const level = req.query.luxury_level;

  const results = DESTINATIONS
    .filter((d) => !level || d.luxury_level === level)
    .map((d) => ({ ...d, estimated_total: d.cost_per_day * days }))
    .filter((d) => d.estimated_total <= maxBudget);

  res.json(results);
});

// ---------- Maps (OpenStreetMap Nominatim: free, no API key) ----------
// GET /api/maps/geocode?address=Kyoto, Japan
// GET /api/maps/search?query=cafes in Islamabad
// Nominatim asks for a User-Agent header and only a few requests per second.
const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search';

async function nominatimSearch(text) {
  const url = `${NOMINATIM_URL}?q=${encodeURIComponent(text)}&format=json&limit=5`;
  const r = await fetch(url, { headers: { 'User-Agent': 'TripMate-student-project/1.0' } });
  const data = await r.json();
  return data.map((p) => ({ name: p.display_name, lat: Number(p.lat), lng: Number(p.lon) }));
}

app.get('/api/maps/geocode', requireLogin, route(async (req, res) => {
  if (!req.query.address) return res.status(400).json({ error: 'address is required' });
  res.json(await nominatimSearch(req.query.address));
}));

app.get('/api/maps/search', requireLogin, route(async (req, res) => {
  if (!req.query.query) return res.status(400).json({ error: 'query is required' });
  res.json(await nominatimSearch(req.query.query));
}));

// ---------- Start the server ----------
const PORT = process.env.PORT || 5000;
const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');

pool.query(schema)
  .then(() => {
    console.log('Database tables are ready');
    app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));
  })
  .catch((err) => {
    console.error('Database connection failed. Check DATABASE_URL in .env');
    console.error(err.message);
    process.exit(1);
  });
