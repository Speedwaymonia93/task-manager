import pg from "pg";

// Extract the pool constructor from the PostgreSQL driver. A pool reuses database connections across queries.
const { Pool } = pg;

// Fail at startup when the connection string is missing. The dev script loads it from .env.
if (!process.env.DATABASE_URL) {
  throw new Error("DATABASE_URL is required");
}

export const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  // Allow up to ten connections in this pool for this process.
  max: 10,
  // Close a connection after it sits idle for 30 seconds.
  idleTimeoutMillis: 30_000,
  // Limit how long the pool waits to obtain a connection to five seconds.
  connectionTimeoutMillis: 5_000,
});

// Handle background errors from idle clients. Errors from active queries reject the query promise.
pool.on("error", (error) => {
  console.error("Unexpected database pool error", error);
});
