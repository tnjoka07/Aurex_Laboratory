import { createHash, randomBytes, randomUUID } from "node:crypto";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import express from "express";
import rateLimit from "express-rate-limit";
import helmet from "helmet";
import bcrypt from "bcryptjs";
import multer from "multer";
import { pool, writeAudit } from "./db.mjs";
import { csvCell, EnquiryValidationError, isRequestKey, makeReference, parseEnquiry, services } from "./domain.mjs";
import {
  acknowledgementBody,
  assertMailConfiguration,
  internalNotificationBody,
  processMailQueue,
} from "./mail.mjs";
import {
  detectFileType,
  assertStorageConfiguration,
  readEncryptedDocument,
  removeStoredDocument,
  scanWithClamAV,
  storeEncryptedDocument,
  UploadError,
} from "./storage.mjs";

const app = express();
const port = Number(process.env.PORT ?? "3000");
const intakeEnabled = process.env.AUREX_INTAKE_ENABLED === "true";
const publicUrlValue = process.env.PUBLIC_BASE_URL ?? "http://localhost:8080";
const publicUrl = new URL(publicUrlValue);
const localHttp = publicUrl.protocol === "http:" && ["localhost", "127.0.0.1"].includes(publicUrl.hostname);
if ((publicUrl.protocol !== "https:" && !localHttp) || publicUrl.pathname !== "/" || publicUrl.search || publicUrl.hash || publicUrl.username || publicUrl.password) {
  throw new Error("PUBLIC_BASE_URL must be an HTTPS origin (HTTP is allowed only for localhost).");
}
if (process.env.NODE_ENV === "production" && publicUrl.protocol === "https:" && process.env.AUREX_COOKIE_SECURE !== "true") {
  throw new Error("AUREX_COOKIE_SECURE=true is required for HTTPS production.");
}
if (process.env.NODE_ENV === "production" && intakeEnabled && publicUrl.protocol !== "https:") {
  throw new Error("Public enquiry intake requires an HTTPS origin.");
}
const publicOrigin = publicUrl.origin;
const sessionCookie = "aurex_admin_session";
const sessionMaxAgeMs = 8 * 60 * 60 * 1000;
const serviceCodes = Object.keys(services);
const proxyHops = Number(process.env.AUREX_TRUST_PROXY_HOPS ?? "2");
if (!Number.isInteger(proxyHops) || proxyHops < 0 || proxyHops > 5) throw new Error("AUREX_TRUST_PROXY_HOPS must be an integer between 0 and 5.");
const dummyPasswordHash = await bcrypt.hash(randomBytes(32).toString("hex"), 12);

app.disable("x-powered-by");
app.set("trust proxy", proxyHops);
app.use(helmet());
app.use((_req, res, next) => {
  res.set({ "Cache-Control": "no-store", Pragma: "no-cache" });
  next();
});
app.use(express.json({ limit: "32kb" }));

function originGuard(req, res, next) {
  if (["GET", "HEAD", "OPTIONS"].includes(req.method)) return next();
  const origin = req.get("origin");
  if (!origin || origin !== publicOrigin) return res.status(403).json({ error: "Request origin is not allowed." });
  next();
}

function cookieValue(req, name) {
  const cookies = req.headers.cookie?.split(";") ?? [];
  for (const cookie of cookies) {
    const separator = cookie.indexOf("=");
    if (separator > 0 && cookie.slice(0, separator).trim() === name) {
      return cookie.slice(separator + 1).trim();
    }
  }
  return "";
}

function setSessionCookie(res, token) {
  const secure = process.env.AUREX_COOKIE_SECURE === "true";
  res.cookie(sessionCookie, token, {
    httpOnly: true,
    secure,
    sameSite: "strict",
    path: "/",
    maxAge: sessionMaxAgeMs,
  });
}

async function requireAdmin(req, res, next) {
  const token = cookieValue(req, sessionCookie);
  if (!token || token.length > 200) return res.status(401).json({ error: "Staff sign-in required." });
  const tokenHash = createHash("sha256").update(token).digest("hex");
  try {
    const result = await pool.query(
      `SELECT users.id, users.email, sessions.token_hash
       FROM admin_sessions sessions
       JOIN admin_users users ON users.id = sessions.admin_id
       WHERE sessions.token_hash = $1 AND sessions.expires_at > now() AND users.enabled = true`,
      [tokenHash],
    );
    if (!result.rowCount) return res.status(401).json({ error: "Staff session has expired. Sign in again." });
    req.admin = result.rows[0];
    next();
  } catch (error) {
    next(error);
  }
}

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many sign-in attempts. Wait 15 minutes and try again." },
});
const intakeLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: "Too many enquiries from this connection. Please try again later." },
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 3, fields: 40, fieldSize: 4096 },
  fileFilter: (_req, file, callback) => {
    if (["application/pdf", "image/jpeg", "image/png"].includes(file.mimetype)) callback(null, true);
    else callback(new UploadError("Only PDF, JPG, and PNG documents are accepted."));
  },
});

function requireIntake(req, res, next) {
  if (!intakeEnabled) {
    return res.status(503).json({
      error: "Online enquiries are currently paused. This submission was not saved. Please contact AUREX or try again when online intake resumes.",
    });
  }
  next();
}

async function existingIdempotentResponse(requestKey) {
  const result = await pool.query("SELECT reference FROM enquiries WHERE request_key = $1", [requestKey]);
  return result.rows[0]?.reference ?? "";
}

app.get("/api/health", async (_req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "connected" });
  } catch (error) {
    console.error(
      "AUREX database health check failed:",
      error instanceof Error ? error.message : "Unknown database error.",
    );
    res.status(503).json({ status: "unavailable", database: "unavailable" });
  }
});

app.post("/api/aurex/enquiries", originGuard, intakeLimiter, requireIntake, upload.array("files", 3), async (req, res) => {
  const body = req.body ?? {};
  const requestKey = body.requestKey;
  if (!isRequestKey(requestKey)) return res.status(400).json({ error: "The enquiry request identifier is invalid. Refresh and try again." });

  const duplicate = await existingIdempotentResponse(requestKey);
  if (duplicate) return res.status(200).json({ reference: duplicate, duplicate: true });

  const enquiry = parseEnquiry(body);
  const storedDocuments = [];
  let client;
  let reference = "";
  let enquiryId = "";
  try {
    for (const file of req.files ?? []) {
      detectFileType(file);
      await scanWithClamAV(file.buffer);
      storedDocuments.push(await storeEncryptedDocument(file));
    }

    client = await pool.connect();
    await client.query("BEGIN");
    const year = new Date().getUTCFullYear();
    const sequence = await client.query(
      `INSERT INTO enquiry_counters (year, service_code, last_sequence)
       VALUES ($1, $2, 1)
       ON CONFLICT (year, service_code)
       DO UPDATE SET last_sequence = enquiry_counters.last_sequence + 1
       RETURNING last_sequence`,
      [year, enquiry.serviceCode],
    );
    reference = makeReference(year, enquiry.serviceCode, sequence.rows[0].last_sequence);
    enquiryId = randomUUID();
    await client.query(
      `INSERT INTO enquiries
        (id, reference, request_key, service_code, service_title, client_name, client_email,
         client_company, client_role, client_phone, client_country, details)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12::jsonb)`,
      [
        enquiryId, reference, requestKey, enquiry.serviceCode, enquiry.serviceTitle, enquiry.name,
        enquiry.email, enquiry.company, enquiry.role, enquiry.phone, enquiry.country,
        JSON.stringify(enquiry.details),
      ],
    );
    for (const document of storedDocuments) {
      await client.query(
        `INSERT INTO enquiry_documents
          (id, enquiry_id, original_name, content_type, encrypted_file_name, file_size, sha256)
         VALUES ($1, $2, $3, $4, $5, $6, $7)`,
        [document.id, enquiryId, document.originalName, document.contentType, document.encryptedFileName, document.size, document.sha256],
      );
    }
    await client.query(
      `INSERT INTO email_jobs (id, enquiry_id, kind, recipient, subject, text_body)
       VALUES
         ($1, $2, 'acknowledgement', $3, $4, $5),
         ($6, $2, 'internal_notification', $7, $8, $9)`,
      [
        randomUUID(), enquiryId, enquiry.email, `AUREX enquiry received — ${reference}`,
        acknowledgementBody(reference), randomUUID(), process.env.AUREX_TEAM_EMAIL,
        `New AUREX enquiry — ${reference}`, internalNotificationBody({
          ...enquiry,
          reference,
        }, storedDocuments.length),
      ],
    );
    await writeAudit(client, {
      enquiryId,
      actorType: "system",
      action: "enquiry_submitted",
      details: { reference, service: enquiry.serviceCode, documentCount: storedDocuments.length },
      ip: req.ip,
    });
    await client.query("COMMIT");
  } catch (error) {
    if (client) await client.query("ROLLBACK").catch((rollbackError) => console.error("AUREX submission rollback failed:", rollbackError.message));
    await Promise.all(storedDocuments.map((document) => removeStoredDocument(document.encryptedFileName)));
    if (error?.code === "23505") {
      const priorReference = await existingIdempotentResponse(requestKey);
      if (priorReference) return res.status(200).json({ reference: priorReference, duplicate: true });
    }
    throw error;
  } finally {
    if (client) client.release();
  }

  processMailQueue().catch((error) => console.error("AUREX email queue processing failed:", error.message));
  res.status(201).json({ reference });
});

const staff = express.Router();
staff.use(originGuard);

staff.get("/session", requireAdmin, (req, res) => {
  res.json({ admin: { id: req.admin.id, email: req.admin.email } });
});

staff.post("/login", loginLimiter, async (req, res) => {
  const body = req.body ?? {};
  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!email || email.length > 254 || !password || password.length > 200) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  const result = await pool.query(
    "SELECT id, email, password_hash FROM admin_users WHERE lower(email) = $1 AND enabled = true",
    [email],
  );
  const admin = result.rows[0];
  const matches = await bcrypt.compare(password, admin?.password_hash ?? dummyPasswordHash);
  if (!admin || !matches) return res.status(401).json({ error: "Email or password is incorrect." });

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    await client.query(
      `INSERT INTO admin_sessions (token_hash, admin_id, expires_at, user_agent)
       VALUES ($1, $2, now() + interval '8 hours', $3)`,
      [tokenHash, admin.id, String(req.get("user-agent") ?? "").slice(0, 300)],
    );
    await client.query("UPDATE admin_users SET last_login_at = now() WHERE id = $1", [admin.id]);
    await writeAudit(client, { actorId: admin.id, actorType: "admin", action: "staff_login", ip: req.ip });
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  setSessionCookie(res, token);
  res.json({ admin: { id: admin.id, email: admin.email } });
});

staff.post("/logout", async (req, res) => {
  const token = cookieValue(req, sessionCookie);
  if (token) {
    const tokenHash = createHash("sha256").update(token).digest("hex");
    const result = await pool.query("DELETE FROM admin_sessions WHERE token_hash = $1 RETURNING admin_id", [tokenHash]);
    if (result.rowCount) {
      await pool.query(
        `INSERT INTO audit_events (actor_id, actor_type, action, ip_address)
         VALUES ($1, 'admin', 'staff_logout', $2)`,
        [result.rows[0].admin_id, req.ip],
      );
    }
  }
  res.clearCookie(sessionCookie, { httpOnly: true, secure: process.env.AUREX_COOKIE_SECURE === "true", sameSite: "strict", path: "/" });
  res.status(204).end();
});

function filtersFromQuery(query) {
  const search = typeof query.q === "string" ? query.q.trim().slice(0, 120) : "";
  const status = typeof query.status === "string" && ["New", "In review", "Awaiting client", "Closed"].includes(query.status) ? query.status : "";
  const service = typeof query.service === "string" && serviceCodes.includes(query.service) ? query.service : "";
  const clauses = [];
  const values = [];
  if (search) {
    values.push(`%${search.replace(/[\\%_]/g, "\\$&")}%`);
    const parameter = `$${values.length}`;
    clauses.push(`(reference ILIKE ${parameter} ESCAPE '\\' OR client_name ILIKE ${parameter} ESCAPE '\\' OR client_email ILIKE ${parameter} ESCAPE '\\' OR client_company ILIKE ${parameter} ESCAPE '\\')`);
  }
  if (status) {
    values.push(status);
    clauses.push(`status = $${values.length}`);
  }
  if (service) {
    values.push(service);
    clauses.push(`service_code = $${values.length}`);
  }
  return { where: clauses.length ? `WHERE ${clauses.join(" AND ")}` : "", values, search, status, service };
}

staff.get("/enquiries/export.csv", requireAdmin, async (req, res) => {
  const filters = filtersFromQuery(req.query);
  const result = await pool.query(
    `SELECT reference, service_title, status, client_name, client_email, client_company,
            client_phone, client_country, created_at
     FROM enquiries ${filters.where}
     ORDER BY created_at DESC LIMIT 10000`,
    filters.values,
  );
  await pool.query(
    `INSERT INTO audit_events (actor_id, actor_type, action, details, ip_address)
     VALUES ($1, 'admin', 'enquiry_exported', $2::jsonb, $3)`,
    [req.admin.id, JSON.stringify({ count: result.rowCount, filters: { q: filters.search, status: filters.status, service: filters.service } }), req.ip],
  );
  const header = ["Reference", "Service", "Status", "Client name", "Email", "Company", "Phone", "Country", "Created at"];
  const lines = [header, ...result.rows.map((row) => [
    row.reference, row.service_title, row.status, row.client_name, row.client_email,
    row.client_company, row.client_phone, row.client_country, row.created_at.toISOString(),
  ])];
  res.set({
    "Content-Type": "text/csv; charset=utf-8",
    "Content-Disposition": 'attachment; filename="aurex-enquiries.csv"',
    "Cache-Control": "no-store",
  });
  res.send(`\uFEFF${lines.map((line) => line.map(csvCell).join(",")).join("\r\n")}`);
});

staff.get("/enquiries", requireAdmin, async (req, res) => {
  const filters = filtersFromQuery(req.query);
  const page = Math.max(1, Math.min(100000, Number.parseInt(String(req.query.page ?? "1"), 10) || 1));
  const limit = Math.max(1, Math.min(100, Number.parseInt(String(req.query.limit ?? "25"), 10) || 25));
  const offset = (page - 1) * limit;
  const [rows, count] = await Promise.all([
    pool.query(
      `SELECT id, reference, service_code, service_title, status, client_name, client_email,
              client_company, client_country, created_at, updated_at
       FROM enquiries ${filters.where}
       ORDER BY created_at DESC LIMIT $${filters.values.length + 1} OFFSET $${filters.values.length + 2}`,
      [...filters.values, limit, offset],
    ),
    pool.query(`SELECT count(*)::int AS total FROM enquiries ${filters.where}`, filters.values),
  ]);
  await pool.query(
    `INSERT INTO audit_events (actor_id, actor_type, action, details, ip_address)
     VALUES ($1, 'admin', 'enquiry_list_viewed', $2::jsonb, $3)`,
    [req.admin.id, JSON.stringify({ searchUsed: Boolean(filters.search), status: filters.status, service: filters.service, page, resultCount: rows.rowCount }), req.ip],
  );
  res.json({ rows: rows.rows, total: count.rows[0].total, page, limit });
});

staff.get("/enquiries/:id", requireAdmin, async (req, res) => {
  const result = await pool.query("SELECT * FROM enquiries WHERE id = $1", [req.params.id]);
  const enquiry = result.rows[0];
  if (!enquiry) return res.status(404).json({ error: "Enquiry not found." });
  const [documents, emails, events] = await Promise.all([
    pool.query(
      `SELECT id, original_name, content_type, file_size, created_at
       FROM enquiry_documents WHERE enquiry_id = $1 ORDER BY created_at`,
      [enquiry.id],
    ),
    pool.query(
      `SELECT id, kind, recipient, subject, text_body, status, attempts, last_error, created_at, sent_at
       FROM email_jobs WHERE enquiry_id = $1 ORDER BY created_at`,
      [enquiry.id],
    ),
    pool.query(
      `SELECT events.id, events.actor_type, users.email AS actor_email,
              events.action, events.details, events.created_at
       FROM audit_events events
       LEFT JOIN admin_users users ON users.id = events.actor_id
       WHERE events.enquiry_id = $1 ORDER BY events.created_at DESC LIMIT 100`,
      [enquiry.id],
    ),
  ]);
  await pool.query(
    `INSERT INTO audit_events (enquiry_id, actor_id, actor_type, action, ip_address)
     VALUES ($1, $2, 'admin', 'enquiry_viewed', $3)`,
    [enquiry.id, req.admin.id, req.ip],
  );
  res.json({ enquiry, documents: documents.rows, emails: emails.rows, events: events.rows });
});

staff.patch("/enquiries/:id", requireAdmin, async (req, res) => {
  const body = req.body ?? {};
  const nextStatus = body.status;
  const note = typeof body.note === "string" ? body.note.trim() : "";
  if ((nextStatus !== undefined && !["New", "In review", "Awaiting client", "Closed"].includes(nextStatus))
      || (body.note !== undefined && (typeof body.note !== "string" || note.length > 2000))) {
    return res.status(400).json({ error: "Status or note is invalid." });
  }
  if (nextStatus === undefined && !note) return res.status(400).json({ error: "Provide a status update or an internal note." });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query("SELECT id, status FROM enquiries WHERE id = $1 FOR UPDATE", [req.params.id]);
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Enquiry not found." });
    }
    const enquiry = result.rows[0];
    if (nextStatus !== undefined && nextStatus !== enquiry.status) {
      await client.query("UPDATE enquiries SET status = $2, updated_at = now() WHERE id = $1", [enquiry.id, nextStatus]);
      await writeAudit(client, {
        enquiryId: enquiry.id, actorId: req.admin.id, actorType: "admin",
        action: "status_changed", details: { from: enquiry.status, to: nextStatus }, ip: req.ip,
      });
    } else if (nextStatus !== undefined) {
      await writeAudit(client, {
        enquiryId: enquiry.id, actorId: req.admin.id, actorType: "admin",
        action: "status_unchanged", details: { status: enquiry.status }, ip: req.ip,
      });
    }
    if (note) {
      await writeAudit(client, {
        enquiryId: enquiry.id, actorId: req.admin.id, actorType: "admin",
        action: "internal_note_added", details: { note }, ip: req.ip,
      });
    }
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError) => console.error("AUREX review rollback failed:", rollbackError.message));
    throw error;
  } finally {
    client.release();
  }
  res.json({ saved: true });
});

staff.post("/enquiries/:id/messages", requireAdmin, async (req, res) => {
  const message = typeof req.body?.message === "string" ? req.body.message.trim() : "";
  if (!message || message.length > 3000) return res.status(400).json({ error: "Message must be between 1 and 3000 characters." });
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const result = await client.query(
      "SELECT id, reference, client_email FROM enquiries WHERE id = $1 FOR UPDATE",
      [req.params.id],
    );
    if (!result.rowCount) {
      await client.query("ROLLBACK");
      return res.status(404).json({ error: "Enquiry not found." });
    }
    const enquiry = result.rows[0];
    const subject = `AUREX update regarding ${enquiry.reference}`;
    const body = [
      `Dear client,`,
      "",
      message,
      "",
      `Your enquiry reference is ${enquiry.reference}.`,
      "",
      "AUREX Laboratories",
    ].join("\n");
    await client.query(
      `INSERT INTO email_jobs (id, enquiry_id, kind, recipient, subject, text_body)
       VALUES ($1, $2, 'staff_message', $3, $4, $5)`,
      [randomUUID(), enquiry.id, enquiry.client_email, subject, body],
    );
    await writeAudit(client, {
      enquiryId: enquiry.id, actorId: req.admin.id, actorType: "admin",
      action: "client_message_queued", details: { subject }, ip: req.ip,
    });
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK").catch((rollbackError) => console.error("AUREX message rollback failed:", rollbackError.message));
    throw error;
  } finally {
    client.release();
  }
  processMailQueue().catch((error) => console.error("AUREX email queue processing failed:", error.message));
  res.status(202).json({ queued: true });
});

staff.get("/enquiries/:id/documents/:documentId", requireAdmin, async (req, res) => {
  const result = await pool.query(
    `SELECT documents.original_name, documents.content_type, documents.encrypted_file_name
     FROM enquiry_documents documents
     JOIN enquiries ON enquiries.id = documents.enquiry_id
     WHERE enquiries.id = $1 AND documents.id = $2`,
    [req.params.id, req.params.documentId],
  );
  if (!result.rowCount) return res.status(404).json({ error: "Document not found." });
  const document = result.rows[0];
  await pool.query(
    `INSERT INTO audit_events (enquiry_id, actor_id, actor_type, action, details, ip_address)
     VALUES ($1, $2, 'admin', 'document_downloaded', $3::jsonb, $4)`,
    [req.params.id, req.admin.id, JSON.stringify({ documentId: req.params.documentId }), req.ip],
  );
  const data = await readEncryptedDocument(document.encrypted_file_name);
  res.set({
    "Content-Type": document.content_type,
    "Content-Disposition": `attachment; filename="aurex-document"; filename*=UTF-8''${encodeURIComponent(document.original_name)}`,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
  });
  res.send(data);
});

staff.use(requireAdmin);
app.use("/api/aurex/staff", staff);

app.use((error, _req, res, _next) => {
  if (error instanceof multer.MulterError) {
    const status = error.code === "LIMIT_FILE_SIZE" || error.code === "LIMIT_FILE_COUNT" ? 413 : 400;
    return res.status(status).json({ error: "The uploaded documents exceed the allowed limits." });
  }
  if (error instanceof UploadError) return res.status(error.status).json({ error: error.message });
  if (error instanceof EnquiryValidationError) return res.status(400).json({ error: error.message });
  if (error?.code === "22P02") return res.status(400).json({ error: "The request contains an invalid identifier or value." });
  console.error("AUREX request failed:", error instanceof Error ? error.message : "Unknown server error");
  res.status(500).json({ error: "The request could not be completed. Please try again or contact AUREX." });
});

let queueRunning = false;
async function runQueue() {
  if (queueRunning) return;
  queueRunning = true;
  try {
    await processMailQueue();
  } catch (error) {
    console.error("AUREX email queue worker failed:", error.message);
  } finally {
    queueRunning = false;
  }
}

export { app };

export async function startServer() {
  if (intakeEnabled) {
    assertMailConfiguration();
    assertStorageConfiguration();
  }
  await pool.query("SELECT 1");
  const server = app.listen(port, "0.0.0.0", () => console.log(`AUREX API listening on ${port}; intake ${intakeEnabled ? "enabled" : "disabled"}.`));
  const worker = setInterval(runQueue, 30000);
  worker.unref();

  async function shutdown() {
    clearInterval(worker);
    server.close(async () => {
      await pool.end();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 10000).unref();
  }
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
  return server;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === resolve(process.argv[1])) await startServer();
