import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";

if (process.env.AUREX_RUN_DATABASE_TESTS !== "true") {
  test("database workflow (run through the Docker test profile)", { skip: true }, () => {});
} else {
  const sentEmails = [];
  const realFetch = globalThis.fetch;
  globalThis.fetch = async (input, options) => {
    const url = new URL(typeof input === "string" ? input : input.url);
    if (url.origin === "https://api.resend.com") {
      sentEmails.push(JSON.parse(options.body));
      return new Response(JSON.stringify({ id: `test-${sentEmails.length}` }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      });
    }
    return realFetch(input, options);
  };

  const { app } = await import("../server/index.mjs");
  const { pool } = await import("../server/db.mjs");
  const bcrypt = (await import("bcryptjs")).default;
  const { once } = await import("node:events");
  const { mkdtemp, rm } = await import("node:fs/promises");
  const os = await import("node:os");
  const path = await import("node:path");
  const { scanWithClamAV } = await import("../server/storage.mjs");
  const origin = new URL(process.env.PUBLIC_BASE_URL).origin;

  test("client submission through staff closure is persisted, emailed, audited, and protected", async () => {
    const directory = await mkdtemp(path.join(os.tmpdir(), "aurex-workflow-"));
    process.env.AUREX_PRIVATE_UPLOAD_DIR = directory;
    const email = `workflow-${Date.now()}@example.test`;
    const password = "Test-only-Aurex-Admin-2026!";
    const adminId = randomUUID();
    const passwordHash = await bcrypt.hash(password, 10);
    const server = app.listen(0, "127.0.0.1");
    await once(server, "listening");
    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;
    let enquiryId = "";
    let cookie = "";

    try {
      await pool.query(
        "INSERT INTO admin_users (id, email, password_hash) VALUES ($1, $2, $3)",
        [adminId, email, passwordHash],
      );

      const health = await fetch(`${baseUrl}/api/health`);
      assert.equal(health.status, 200);
      assert.deepEqual(await health.json(), { status: "ok", database: "connected" });

      const originalPoolQuery = pool.query;
      try {
        pool.query = async () => {
          throw new Error("Synthetic database health failure.");
        };
        const unavailable = await fetch(`${baseUrl}/api/health`);
        assert.equal(unavailable.status, 503);
        assert.deepEqual(await unavailable.json(), { status: "unavailable", database: "unavailable" });
      } finally {
        pool.query = originalPoolQuery;
      }

      const invalid = new FormData();
      invalid.set("requestKey", randomUUID());
      invalid.set("service", "BAD");
      const invalidResponse = await fetch(`${baseUrl}/api/aurex/enquiries`, {
        method: "POST",
        headers: { Origin: origin },
        body: invalid,
      });
      assert.equal(invalidResponse.status, 400);
      assert.equal((await invalidResponse.json()).error, "Choose a valid service.");

      const cleanPdf = Buffer.from("%PDF-1.4\nAUREX integration test document\n%%EOF\n");
      const deadline = Date.now() + 180000;
      while (true) {
        try {
          await scanWithClamAV(cleanPdf);
          break;
        } catch (error) {
          if (error.status !== 503 || Date.now() >= deadline) throw error;
          await new Promise((resolve) => setTimeout(resolve, 2000));
        }
      }

      const requestKey = randomUUID();
      const form = new FormData();
      for (const [key, value] of Object.entries({
        service: "GEN",
        serviceField: "Partnership",
        context: "Synthetic enquiry used only to verify the local staging workflow.",
        name: "=SUM(1,1)",
        email: "synthetic-client@example.test",
        company: "AUREX Test Company",
        role: "Test Contact",
        phone: "+254700000000",
        country: "Kenya",
        consent: "yes",
        website: "",
        requestKey,
      })) form.set(key, value);
      form.append("files", new Blob([cleanPdf], { type: "application/pdf" }), "synthetic.pdf");
      const submission = await fetch(`${baseUrl}/api/aurex/enquiries`, {
        method: "POST",
        headers: { Origin: origin },
        body: form,
      });
      assert.equal(submission.status, 201);
      const accepted = await submission.json();
      assert.match(accepted.reference, /^AUR-\d{4}-GEN-\d{6,}$/);

      const stored = await pool.query(
        "SELECT id, status FROM enquiries WHERE reference = $1 AND request_key = $2",
        [accepted.reference, requestKey],
      );
      assert.equal(stored.rowCount, 1);
      enquiryId = stored.rows[0].id;
      assert.equal(stored.rows[0].status, "New");

      const unauthenticated = await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}`);
      assert.equal(unauthenticated.status, 401);

      const login = await fetch(`${baseUrl}/api/aurex/staff/login`, {
        method: "POST",
        headers: { Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      assert.equal(login.status, 200);
      cookie = login.headers.get("set-cookie").split(";")[0];

      const listing = await fetch(`${baseUrl}/api/aurex/staff/enquiries?q=${encodeURIComponent(accepted.reference)}&status=New`, {
        headers: { Cookie: cookie },
      });
      assert.equal(listing.status, 200);
      assert.equal((await listing.json()).rows[0].reference, accepted.reference);

      const detailResponse = await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}`, {
        headers: { Cookie: cookie },
      });
      assert.equal(detailResponse.status, 200);
      let detail = await detailResponse.json();
      assert.equal(detail.documents.length, 1);
      assert.equal(detail.emails.length, 2);
      const downloaded = await fetch(
        `${baseUrl}/api/aurex/staff/enquiries/${enquiryId}/documents/${detail.documents[0].id}`,
        { headers: { Cookie: cookie } },
      );
      assert.equal(downloaded.status, 200);
      assert.deepEqual(Buffer.from(await downloaded.arrayBuffer()), cleanPdf);

      const review = await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "In review", note: "Synthetic internal review note." }),
      });
      assert.equal(review.status, 200);

      const clientMessage = await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}/messages`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ message: "This is a synthetic status update." }),
      });
      assert.equal(clientMessage.status, 202);

      const close = await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}`, {
        method: "PATCH",
        headers: { Cookie: cookie, Origin: origin, "Content-Type": "application/json" },
        body: JSON.stringify({ status: "Closed" }),
      });
      assert.equal(close.status, 200);

      const duplicateForm = new FormData();
      duplicateForm.set("requestKey", requestKey);
      const duplicate = await fetch(`${baseUrl}/api/aurex/enquiries`, {
        method: "POST",
        headers: { Origin: origin },
        body: duplicateForm,
      });
      assert.equal(duplicate.status, 200);
      assert.equal((await duplicate.json()).reference, accepted.reference);

      const csv = await fetch(`${baseUrl}/api/aurex/staff/enquiries/export.csv?q=${encodeURIComponent(accepted.reference)}`, {
        headers: { Cookie: cookie },
      });
      assert.equal(csv.status, 200);
      assert.match(await csv.text(), /'=SUM/);

      const mailDeadline = Date.now() + 10000;
      let mailStatus;
      do {
        mailStatus = await pool.query(
          "SELECT kind, status FROM email_jobs WHERE enquiry_id = $1 ORDER BY created_at",
          [enquiryId],
        );
        if (mailStatus.rows.length === 3 && mailStatus.rows.every((row) => row.status === "sent")) break;
        await new Promise((resolve) => setTimeout(resolve, 100));
      } while (Date.now() < mailDeadline);
      assert.equal(mailStatus.rows.length, 3);
      assert.ok(mailStatus.rows.every((row) => row.status === "sent"));
      assert.equal(sentEmails.length, 3);
      assert.ok(sentEmails.every((message) => message.reply_to === process.env.AUREX_TEAM_EMAIL));

      const audit = await pool.query(
        "SELECT action FROM audit_events WHERE enquiry_id = $1",
        [enquiryId],
      );
      const actions = new Set(audit.rows.map((row) => row.action));
      for (const action of ["enquiry_submitted", "status_changed", "internal_note_added", "client_message_queued", "document_downloaded", "email_sent"]) {
        assert.ok(actions.has(action), `audit action ${action} should exist`);
      }
      detail = (await (await fetch(`${baseUrl}/api/aurex/staff/enquiries/${enquiryId}`, { headers: { Cookie: cookie } })).json());
      assert.equal(detail.enquiry.status, "Closed");
      assert.ok(detail.events.some((event) => event.details.note === "Synthetic internal review note."));

      const wrongOrigin = await fetch(`${baseUrl}/api/aurex/staff/login`, {
        method: "POST",
        headers: { Origin: "https://attacker.example", "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      assert.equal(wrongOrigin.status, 403);

      const logout = await fetch(`${baseUrl}/api/aurex/staff/logout`, {
        method: "POST",
        headers: { Cookie: cookie, Origin: origin },
      });
      assert.equal(logout.status, 204);
      const expiredSession = await fetch(`${baseUrl}/api/aurex/staff/session`, {
        headers: { Cookie: cookie },
      });
      assert.equal(expiredSession.status, 401);
    } finally {
      if (enquiryId) {
        await pool.query("DELETE FROM audit_events WHERE enquiry_id = $1", [enquiryId]);
        await pool.query("DELETE FROM enquiries WHERE id = $1", [enquiryId]);
      }
      await pool.query("DELETE FROM audit_events WHERE actor_id = $1", [adminId]);
      await pool.query("DELETE FROM admin_users WHERE id = $1", [adminId]);
      await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
      await rm(directory, { recursive: true, force: true });
      await pool.end();
      globalThis.fetch = realFetch;
    }
  });
}
