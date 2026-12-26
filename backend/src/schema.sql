-- Tables for TripMate. "IF NOT EXISTS" means it is safe to run again.

CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  phone VARCHAR(30),
  profile_picture_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS trips (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  trip_name VARCHAR(150) NOT NULL,
  description TEXT,
  start_date DATE,
  end_date DATE,
  budget NUMERIC(12,2),
  is_completed BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS destinations (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  location VARCHAR(200),
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  start_date DATE,
  end_date DATE,
  estimated_budget NUMERIC(12,2)
);

CREATE TABLE IF NOT EXISTS places (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  place_type VARCHAR(50),
  latitude NUMERIC(9,6),
  longitude NUMERIC(9,6),
  opening_hours VARCHAR(150),
  contact_info VARCHAR(150)
);

CREATE TABLE IF NOT EXISTS itinerary_items (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  item_date DATE NOT NULL,
  notes TEXT
);

CREATE TABLE IF NOT EXISTS activities (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  itinerary_id INTEGER REFERENCES itinerary_items(id) ON DELETE SET NULL,
  name VARCHAR(150) NOT NULL,
  start_time TIME,
  end_time TIME,
  estimated_cost NUMERIC(12,2)
);

CREATE TABLE IF NOT EXISTS accommodations (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name VARCHAR(150) NOT NULL,
  check_in DATE,
  check_out DATE,
  cost_per_night NUMERIC(12,2),
  booking_reference VARCHAR(100)
);

CREATE TABLE IF NOT EXISTS expenses (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  category VARCHAR(80) NOT NULL,
  amount NUMERIC(12,2) NOT NULL,
  currency VARCHAR(10) DEFAULT 'USD',
  paid_by VARCHAR(100),
  expense_date DATE
);

CREATE TABLE IF NOT EXISTS companions (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(150),
  role VARCHAR(30) DEFAULT 'participant'
);

CREATE TABLE IF NOT EXISTS reviews (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  destination_id INTEGER REFERENCES destinations(id) ON DELETE CASCADE,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  rating INTEGER CHECK (rating BETWEEN 1 AND 5),
  review_text TEXT
);

CREATE TABLE IF NOT EXISTS bookings (
  id SERIAL PRIMARY KEY,
  trip_id INTEGER NOT NULL REFERENCES trips(id) ON DELETE CASCADE,
  booking_type VARCHAR(30) NOT NULL CHECK (booking_type IN ('flight', 'car', 'hotel', 'ticket', 'reservation', 'tour')),
  title VARCHAR(150) NOT NULL,
  provider VARCHAR(150),
  cost NUMERIC(12,2),
  booking_date DATE,
  reference_code VARCHAR(100)
);

-- Added later: these lines add new columns to tables that already exist.
ALTER TABLE users ADD COLUMN IF NOT EXISTS city VARCHAR(100);
ALTER TABLE users ADD COLUMN IF NOT EXISTS about TEXT;
ALTER TABLE trips ADD COLUMN IF NOT EXISTS destination VARCHAR(150);
ALTER TABLE companions ADD COLUMN IF NOT EXISTS phone VARCHAR(30);
