import { pool } from "./db.mjs";

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
  })[char]);
}

export function assertMailConfiguration() {
  for (const name of ["RESEND_API_KEY", "AUREX_FROM_EMAIL", "AUREX_TEAM_EMAIL", "PUBLIC_BASE_URL"]) {
    if (!process.env[name]) throw new Error(`${name} must be configured before enquiry intake is enabled.`);
  }
}

async function deliver(job, fetchImpl) {
  const text = job.text_body;
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6">${escapeHtml(text).replace(/\n/g, "<br>")}</div>`;
  const response = await fetchImpl("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.AUREX_FROM_EMAIL,
      to: [job.recipient],
      subject: job.subject,
      reply_to: process.env.AUREX_REPLY_TO_EMAIL || process.env.AUREX_TEAM_EMAIL,
      text,
      html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!response.ok) throw new Error(`Mail provider returned HTTP ${response.status}.`);
}

export async function processMailQueue(fetchImpl = fetch) {
  const client = await pool.connect();
  let jobs;
  try {
    await client.query("BEGIN");
    await client.query(`
      UPDATE email_jobs SET status = 'queued', next_attempt_at = now(), sending_started_at = NULL
      WHERE status = 'sending' AND sending_started_at < now() - interval '10 minutes'
    `);
    const result = await client.query(`
      WITH ready AS (
        SELECT id FROM email_jobs
        WHERE status = 'queued' AND next_attempt_at <= now() AND attempts < 8
        ORDER BY created_at
        FOR UPDATE SKIP LOCKED
        LIMIT 10
      )
      UPDATE email_jobs jobs
      SET status = 'sending', attempts = jobs.attempts + 1, sending_started_at = now()
      FROM ready
      WHERE jobs.id = ready.id
      RETURNING jobs.id, jobs.enquiry_id, jobs.kind, jobs.recipient, jobs.subject,
        jobs.text_body, jobs.attempts
    `);
    jobs = result.rows;
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }

  for (const job of jobs) {
    try {
      await deliver(job, fetchImpl);
      await pool.query(
        "UPDATE email_jobs SET status = 'sent', sent_at = now(), last_error = NULL, sending_started_at = NULL WHERE id = $1",
        [job.id],
      );
      await pool.query(
        `INSERT INTO audit_events (enquiry_id, actor_type, action, details)
         VALUES ($1, 'system', 'email_sent', $2::jsonb)`,
        [job.enquiry_id, JSON.stringify({ kind: job.kind, recipient: job.recipient })],
      );
    } catch (error) {
      const terminal = job.attempts >= 8;
      const delaySeconds = Math.min(60 * 60, 30 * 2 ** (job.attempts - 1));
      const safeError = error instanceof Error ? error.message.slice(0, 200) : "Mail delivery failed.";
      await pool.query(
        `UPDATE email_jobs
         SET status = $2, next_attempt_at = now() + ($3 * interval '1 second'),
             last_error = $4, sending_started_at = NULL
         WHERE id = $1`,
        [job.id, terminal ? "failed" : "queued", delaySeconds, safeError],
      );
      await pool.query(
        `INSERT INTO audit_events (enquiry_id, actor_type, action, details)
         VALUES ($1, 'system', 'email_delivery_failed', $2::jsonb)`,
        [job.enquiry_id, JSON.stringify({ kind: job.kind, attempt: job.attempts, terminal })],
      );
    }
  }
  return jobs.length;
}

export function acknowledgementBody(reference) {
  return [
    "Thank you for contacting AUREX Laboratories.",
    "",
    `Your enquiry has been received. Your reference is ${reference}.`,
    "Please quote this reference in any follow-up communication.",
    "",
    "This acknowledgement confirms receipt only. It is not a quotation, trade acceptance, assay result, or export permit.",
    "",
    "AUREX Laboratories",
    "The Gold Standard of Trust.",
  ].join("\n");
}

export function internalNotificationBody(enquiry, documentCount) {
  const lines = [
    `A new ${enquiry.serviceTitle} enquiry was received.`,
    `Reference: ${enquiry.reference}`,
    `Client: ${enquiry.name}`,
    `Email: ${enquiry.email}`,
    `Company: ${enquiry.company || "Not provided"}`,
    `Phone: ${enquiry.phone || "Not provided"}`,
    `Country: ${enquiry.country}`,
    `Documents: ${documentCount}`,
    "",
    "Submitted enquiry details:",
    ...Object.entries(enquiry.details)
      .filter(([key, value]) => key !== "consent" && value !== "" && value !== undefined)
      .map(([key, value]) => `${key}: ${Array.isArray(value) ? value.join(", ") : value}`),
    "",
    `Review securely: ${process.env.PUBLIC_BASE_URL}/enquiry-admin/`,
    "",
    "Open documents only from the authenticated dashboard.",
  ];
  return lines.join("\n");
}
