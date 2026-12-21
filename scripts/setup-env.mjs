import { randomBytes } from "node:crypto";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const examplePath = fileURLToPath(new URL("../.staging.env.example", import.meta.url));
const envPath = process.env.AUREX_ENV_OUTPUT_PATH
  ? path.resolve(process.env.AUREX_ENV_OUTPUT_PATH)
  : fileURLToPath(new URL("../.env", import.meta.url));
if (existsSync(envPath)) {
  console.error(".env already exists. It was not changed.");
  process.exit(1);
}

const template = readFileSync(examplePath, "utf8")
  .replace("AUREX_DB_ADMIN_PASSWORD=replace-with-a-random-64-character-hex-secret", `AUREX_DB_ADMIN_PASSWORD=${randomBytes(32).toString("hex")}`)
  .replace("AUREX_DB_PASSWORD=replace-with-a-random-64-character-hex-secret", `AUREX_DB_PASSWORD=${randomBytes(32).toString("hex")}`)
  .replace("AUREX_DB_READONLY_PASSWORD=replace-with-a-random-64-character-hex-secret", `AUREX_DB_READONLY_PASSWORD=${randomBytes(32).toString("hex")}`)
  .replace("PGADMIN_DEFAULT_PASSWORD=replace-with-a-random-64-character-hex-secret", `PGADMIN_DEFAULT_PASSWORD=${randomBytes(32).toString("hex")}`)
  .replace("AUREX_UPLOAD_ENCRYPTION_KEY=replace-with-base64-for-32-random-bytes", `AUREX_UPLOAD_ENCRYPTION_KEY=${randomBytes(32).toString("base64")}`);
writeFileSync(envPath, template, { flag: "wx", mode: 0o600 });
console.log("Created private .env with separate random database passwords and a document-encryption key.");
console.log("Configure your public URL, mail sender, team inbox, and production HTTPS settings before enabling intake.");
