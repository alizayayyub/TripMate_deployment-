// Connects to PostgreSQL. All other files use this "pool" to run SQL.
require('dotenv').config();
const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

module.exports = pool;
