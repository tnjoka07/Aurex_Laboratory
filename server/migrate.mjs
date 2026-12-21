import { readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { pool } from "./db.mjs";

const directory = path.join(path.dirname(fileURLToPath(import.meta.url)), "migrations");
const appPassword = process.env.AUREX_APP_DB_PASSWORD ?? "";
if (appPassword.length < 32) throw new Error("AUREX_APP_DB_PASSWORD must contain at least 32 characters.");
const readOnlyPassword = process.env.AUREX_READONLY_DB_PASSWORD ?? "";
if (readOnlyPassword.length < 32) throw new Error("AUREX_READONLY_DB_PASSWORD must contain at least 32 characters.");

const client = await pool.connect();
try {
  await client.query("SELECT pg_advisory_lock(812739041)");
  await client.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id text PRIMARY KEY,
      applied_at timestamptz NOT NULL DEFAULT now()
    )
  `);
  const files = (await readdir(directory)).filter((file) => /^\d+_[a-z0-9_]+\.sql$/.test(file)).sort();
  for (const file of files) {
    const exists = await client.query("SELECT 1 FROM schema_migrations WHERE id = $1", [file]);
    if (exists.rowCount) continue;
    const sql = await readFile(path.join(directory, file), "utf8");
    await client.query("BEGIN");
    try {
      await client.query(sql);
      await client.query("INSERT INTO schema_migrations (id) VALUES ($1)", [file]);
      await client.query("COMMIT");
      console.log(`Applied database migration ${file}`);
    } catch (error) {
      await client.query("ROLLBACK");
      throw error;
    }
  }

  const role = await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", ["aurex_app"]);
  if (role.rowCount) {
    const formatted = await client.query(
      "SELECT format('ALTER ROLE aurex_app WITH LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION', $1::text) AS sql",
      [appPassword],
    );
    await client.query(formatted.rows[0].sql);
  } else {
    const formatted = await client.query(
      "SELECT format('CREATE ROLE aurex_app WITH LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION', $1::text) AS sql",
      [appPassword],
    );
    await client.query(formatted.rows[0].sql);
  }

  await client.query("GRANT CONNECT ON DATABASE aurex TO aurex_app");
  await client.query("GRANT USAGE ON SCHEMA public TO aurex_app");
  await client.query("GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO aurex_app");
  await client.query("GRANT USAGE, SELECT ON ALL SEQUENCES IN SCHEMA public TO aurex_app");
  await client.query(
    "ALTER DEFAULT PRIVILEGES FOR ROLE aurex_admin IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO aurex_app",
  );
  await client.query(
    "ALTER DEFAULT PRIVILEGES FOR ROLE aurex_admin IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO aurex_app",
  );

  const readOnlyRole = await client.query("SELECT 1 FROM pg_roles WHERE rolname = $1", ["aurex_readonly"]);
  const readOnlyRoleSql = await client.query(
    `SELECT format(
      '${readOnlyRole.rowCount ? "ALTER ROLE" : "CREATE ROLE"} aurex_readonly WITH LOGIN PASSWORD %L NOSUPERUSER NOCREATEDB NOCREATEROLE NOREPLICATION',
      $1::text
    ) AS sql`,
    [readOnlyPassword],
  );
  await client.query(readOnlyRoleSql.rows[0].sql);
  await client.query("GRANT CONNECT ON DATABASE aurex TO aurex_readonly");
  await client.query("GRANT USAGE ON SCHEMA public TO aurex_readonly");
  await client.query("GRANT SELECT ON ALL TABLES IN SCHEMA public TO aurex_readonly");
  await client.query(
    "ALTER DEFAULT PRIVILEGES FOR ROLE aurex_admin IN SCHEMA public GRANT SELECT ON TABLES TO aurex_readonly",
  );
} finally {
  await client.query("SELECT pg_advisory_unlock(812739041)");
  client.release();
  await pool.end();
}
