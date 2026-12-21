import { randomBytes } from "node:crypto";
import { appendFile, readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";

const envPath = fileURLToPath(new URL("../.env", import.meta.url));
let existing;
try {
  existing = await readFile(envPath, "utf8");
} catch (error) {
  if (error.code === "ENOENT") throw new Error("Create the private .env first with npm run setup:env.");
  throw error;
}

const credentials = [
  ["AUREX_DB_READONLY_PASSWORD", randomBytes(32).toString("hex")],
  ["PGADMIN_DEFAULT_EMAIL", "database-admin@aurexlaboratories.com"],
  ["PGADMIN_DEFAULT_PASSWORD", randomBytes(32).toString("hex")],
  ["PGADMIN_PORT", "5050"],
];

for (const [name] of credentials) {
  if (new RegExp(`^${name}=\\s*$`, "m").test(existing)) {
    throw new Error(`${name} exists but is empty. Set it in .env before continuing.`);
  }
}

const additions = credentials.filter(([name]) => !new RegExp(`^${name}=`, "m").test(existing));

if (additions.length) {
  const prefix = existing.length && !existing.endsWith("\n") ? "\n" : "";
  const lines = additions.map(([name, value]) => `${name}=${value}`).join("\n");
  await appendFile(envPath, `${prefix}\n# Local-only pgAdmin access; do not commit or share these credentials.\n${lines}\n`, { encoding: "utf8" });
}

console.log("pgAdmin configuration is present in the ignored .env file. Credentials were not printed.");
console.log("Open .env locally to retrieve the pgAdmin login and read-only database password.");
