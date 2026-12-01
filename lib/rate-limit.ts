import pool from "./db";

const UPSERT_SQL = `
  WITH cleanup AS (
    DELETE FROM rate_limit_counters WHERE reset_at < NOW() - INTERVAL '1 day'
  )
  INSERT INTO rate_limit_counters (key, count, reset_at)
  VALUES ($1, 1, NOW() + $2 * INTERVAL '1 millisecond')
  ON CONFLICT (key) DO UPDATE
    SET count = CASE
          WHEN rate_limit_counters.reset_at <= NOW() THEN 1
          ELSE rate_limit_counters.count + 1
        END,
        reset_at = CASE
          WHEN rate_limit_counters.reset_at <= NOW() THEN NOW() + $2 * INTERVAL '1 millisecond'
          ELSE rate_limit_counters.reset_at
        END
  RETURNING count <= $3 AS allowed
`;

let tableReady: Promise<void> | undefined;

function ensureRateLimitTable(): Promise<void> {
  if (!tableReady) {
    tableReady = pool
      .query(`
        CREATE TABLE IF NOT EXISTS rate_limit_counters (
          key TEXT PRIMARY KEY,
          count INTEGER NOT NULL,
          reset_at TIMESTAMPTZ NOT NULL
        )
      `)
      .then(() => undefined)
      .catch((error) => {
        tableReady = undefined;
        throw error;
      });
  }
  return tableReady;
}

export async function rateLimit(
  key: string,
  limit = 8,
  windowMs = 60_000
): Promise<boolean> {
  await ensureRateLimitTable();
  try {
    const result = await pool.query<{ allowed: boolean }>(UPSERT_SQL, [
      key.slice(0, 255),
      Math.max(1, Math.floor(windowMs)),
      Math.max(1, Math.floor(limit)),
    ]);
    return result.rows[0]?.allowed === true;
  } catch (error) {
    console.error("Rate limit check failed:", error);
    return false;
  }
}
