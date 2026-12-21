import pg from "pg";

const { Pool } = pg;
const connectionString = process.env.DATABASE_URL;
if (!connectionString) throw new Error("DATABASE_URL is required.");

export const pool = new Pool({
  connectionString,
  max: Number(process.env.DB_POOL_SIZE ?? "10"),
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 10000,
});

export async function writeAudit(client, { enquiryId = null, actorId = null, actorType = "system", action, details = {}, ip = null }) {
  await client.query(
    `INSERT INTO audit_events (enquiry_id, actor_id, actor_type, action, details, ip_address)
     VALUES ($1, $2, $3, $4, $5::jsonb, $6)`,
    [enquiryId, actorId, actorType, action, JSON.stringify(details), ip],
  );
}

export async function closePool() {
  await pool.end();
}
