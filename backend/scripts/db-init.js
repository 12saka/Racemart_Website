const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const pool = new Pool({
  connectionString:
    process.env.DATABASE_URL ||
    "postgresql://postgres:saka77@localhost:5432/racemart_db",
});

async function run() {
  const schema = fs.readFileSync(path.join(__dirname, "../src/database/schema.sql"), "utf8");
  const seed = fs.readFileSync(path.join(__dirname, "../src/database/seed.sql"), "utf8");
  await pool.query(schema);
  await pool.query(seed);
  await pool.end();
  console.log("PostgreSQL schema and seed data applied.");
}

run().catch(async (error) => {
  console.error(error.message);
  await pool.end();
  process.exit(1);
});
