import { randomUUID } from "node:crypto";
import readline from "node:readline/promises";
import bcrypt from "bcryptjs";
import { pool } from "./db.mjs";

function readHidden(prompt) {
  const input = process.stdin;
  if (!input.isTTY || typeof input.setRawMode !== "function") {
    return Promise.reject(new Error("Run this command from an interactive terminal so the password is not echoed."));
  }
  return new Promise((resolve, reject) => {
    let value = "";
    const cleanup = () => {
      input.setRawMode(false);
      input.pause();
      input.removeListener("data", onData);
    };
    const onData = (chunk) => {
      for (const byte of chunk) {
        if (byte === 3) {
          cleanup();
          reject(new Error("Cancelled."));
          return;
        }
        if (byte === 13 || byte === 10) {
          cleanup();
          process.stdout.write("\n");
          resolve(value);
          return;
        }
        if (byte === 8 || byte === 127) value = value.slice(0, -1);
        else if (byte >= 32 && byte <= 126) value += String.fromCharCode(byte);
      }
    };
    process.stdout.write(prompt);
    input.setRawMode(true);
    input.resume();
    input.on("data", onData);
  });
}

async function passwordHash() {
  const password = await readHidden("New administrator password (min 14 characters): ");
  if (password.length < 14 || Buffer.byteLength(password) > 72) {
    throw new Error("Password must be at least 14 characters and no more than 72 UTF-8 bytes.");
  }
  const confirmation = await readHidden("Confirm password: ");
  if (password !== confirmation) throw new Error("The passwords do not match.");
  return bcrypt.hash(password, 12);
}

const [action = "create", suppliedEmail] = process.argv.slice(2);
const prompt = readline.createInterface({ input: process.stdin, output: process.stdout });
try {
  if (!["create", "reset", "enable", "disable"].includes(action)) {
    throw new Error("Usage: node server/admin-cli.mjs [create|reset|enable|disable] [email]");
  }
  const email = (suppliedEmail ?? await prompt.question("Administrator email: ")).trim().toLowerCase();
  prompt.close();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254) throw new Error("Enter a valid email address.");

  if (action === "create") {
    const hash = await passwordHash();
    const id = randomUUID();
    await pool.query("INSERT INTO admin_users (id, email, password_hash) VALUES ($1, $2, $3)", [id, email, hash]);
    await pool.query(
      `INSERT INTO audit_events (actor_type, action, details)
       VALUES ('system', 'administrator_created', $1::jsonb)`,
      [JSON.stringify({ email })],
    );
    console.log(`Administrator ${email} created.`);
  } else {
    const result = await pool.query("SELECT id, enabled FROM admin_users WHERE lower(email) = $1", [email]);
    const admin = result.rows[0];
    if (!admin) throw new Error("No administrator exists with that email.");
    if (action === "reset") {
      const hash = await passwordHash();
      await pool.query("UPDATE admin_users SET password_hash = $2 WHERE id = $1", [admin.id, hash]);
      await pool.query("DELETE FROM admin_sessions WHERE admin_id = $1", [admin.id]);
    } else if (action === "disable") {
      if (admin.enabled) {
        const active = await pool.query("SELECT count(*)::int AS total FROM admin_users WHERE enabled = true");
        if (active.rows[0].total <= 1) throw new Error("Cannot disable the last active administrator.");
      }
      await pool.query("UPDATE admin_users SET enabled = false WHERE id = $1", [admin.id]);
      await pool.query("DELETE FROM admin_sessions WHERE admin_id = $1", [admin.id]);
    } else {
      await pool.query("UPDATE admin_users SET enabled = true WHERE id = $1", [admin.id]);
    }
    await pool.query(
      `INSERT INTO audit_events (actor_type, action, details)
       VALUES ('system', 'administrator_${action}', $1::jsonb)`,
      [JSON.stringify({ email })],
    );
    console.log(`Administrator ${email} ${action === "reset" ? "password reset; sessions revoked" : `${action}d`}.`);
  }
} catch (error) {
  prompt.close();
  console.error(error instanceof Error ? error.message : "Administrator operation failed.");
  process.exitCode = 1;
} finally {
  await pool.end();
}
