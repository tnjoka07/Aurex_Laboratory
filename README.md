# AUREX Laboratories website and enquiry system

The public website and enquiry system run as one AUREX-owned Docker Compose deployment. The existing React/Vite website design remains in place. The service uses a private PostgreSQL 16 container, a same-origin Node API, an integrated AUREX staff workspace, Resend email delivery, and ClamAV scanning with encrypted private document storage. It does not use Avenor code, accounts, databases, or credentials.

The public service page remains `/request-a-service/`; the staff workspace is `/enquiry-admin/`. Enquiry pages are not linked in public navigation except for the existing request-service route. Staff access has no public registration.

The current public domain is still served by GitHub Pages, which publishes only the static React site and cannot run this API or PostgreSQL. Until the Docker stack is deployed to an always-on VPS and the website DNS is changed to that VPS, the live staff sign-in and public enquiry API will return 404/unavailable. Do not enable public intake or rely on live enquiry submission before the VPS cutover and staging acceptance.

The Docker API exposes `GET /api/health` through the same-origin web proxy. It returns `200 {"status":"ok","database":"connected"}` when PostgreSQL responds to a lightweight query, or `503 {"status":"unavailable","database":"unavailable"}` when the database check fails. The API and Docker health checks use this endpoint. This check is for service monitoring; it does not reveal database credentials or connection details.

## Security boundaries

- PostgreSQL has no published host port. Only the API and one-shot migration service can reach it on the private Docker network. Migrations use the database owner; the API uses a separate least-privilege account without schema or role administration rights.
- Database and document data use named Docker volumes. Uploaded documents are checked by file signature, scanned by ClamAV, encrypted with AES-256-GCM, and only downloadable after staff authentication. Files are never served from the public website directory.
- Administrator passwords are bcrypt-hashed. Sessions use random opaque tokens stored as hashes, HttpOnly/SameSite cookies, an exact same-origin check, expiry, and sign-in rate limits.
- Enquiry data and each status change, internal note, client message, export, detail view, and document download are recorded in PostgreSQL audit history.
- The database assigns references atomically in the format `AUR-YEAR-SERVICE-SEQUENCE`; a browser retry with the same request ID returns the existing reference rather than creating a duplicate.
- Acknowledgement and internal notification emails are queued immediately. Failed deliveries retry with backoff and appear in the staff email history.
- Intake defaults to disabled. Do not enable it until the staging workflow has passed.
- Never commit `.env`, expose database or Resend credentials in `VITE_*` variables, publish PostgreSQL or private-upload ports, or share backups containing client information.

The hosted Supabase project has not been deleted or changed. Removing this website's old local Supabase integration did not remove cloud data; handle that separately after confirming retention and rollback needs.

## Requirements and local setup

Requirements: Node.js 22+, Docker Engine, and Docker Compose.

```sh
npm ci
npm run typecheck
npm test
npm run build
npm run setup:env
```

`setup:env` creates an ignored `.env` only if one does not already exist. It generates separate random database-owner, runtime, and read-only passwords plus a 32-byte document-encryption key without printing any secret. It will not overwrite an existing `.env`. Run `npm run setup:pgadmin` to safely add missing local pgAdmin credentials to an existing `.env`.

The generated values are for local testing. Before production, edit `.env` in a private editor:

- Set `PUBLIC_BASE_URL` to the exact HTTPS website origin.
- Set a verified `AUREX_FROM_EMAIL`, a private test/team inbox, and `RESEND_API_KEY`. Set `AUREX_REPLY_TO_EMAIL` to a mailbox that is already receiving mail (for example `info@aurexlaboratories.com`).
- Keep `AUREX_INTAKE_ENABLED=false` until acceptance is complete.
- For local HTTP testing, use `AUREX_NODE_ENV=development`, `PUBLIC_BASE_URL=http://localhost:8080`, `AUREX_COOKIE_SECURE=false`, and `AUREX_TRUST_PROXY_HOPS=1`.
- For public deployment through Caddy, set `AUREX_NODE_ENV=production`, `AUREX_DOMAIN` to the DNS hostname, `PUBLIC_BASE_URL=https://<hostname>`, `AUREX_COOKIE_SECURE=true`, and `AUREX_TRUST_PROXY_HOPS=2`.
- The public WhatsApp button and contact page use the director-provided number `+254732954845`; the contact page also lists the office landline `020 2080002`.

Outbound enquiry emails are sent by Resend. Replies use `AUREX_REPLY_TO_EMAIL` (or `AUREX_TEAM_EMAIL` if it is blank) and are received by that mailbox's mail provider. Configure mailbox MX records separately from the website A/AAAA/CNAME records. Inbound email replies are not imported into the staff dashboard; use the Namecheap mailbox for client replies.

When DNS is hosted at Namecheap, keep the website records and mail records separate. Use the VPS address for the website A/AAAA records only after a VPS is ready; preserve the MX records required by the active Namecheap mailbox. Public DNS currently shows Namecheap `eforward` MX records, so confirm an email-forwarding destination or activate a mailbox before relying on `info@aurexlaboratories.com`. In Resend, add a dedicated sending subdomain such as `send.aurexlaboratories.com`, then copy its exact SPF/DKIM records from the Resend dashboard into Namecheap Advanced DNS. Set the sender to an address at that verified subdomain, and use `info@aurexlaboratories.com` for the team inbox and reply-to once its receiving route works. Do not publish multiple SPF TXT records for one hostname or overwrite mail MX records when changing the website A/CNAME records.

Never paste `.env` values into chat or source control. On Windows, restrict the file's ACL to the deployment account. On Linux, keep it readable only by the deployment operator (`chmod 600 .env`).

When `AUREX_INTAKE_ENABLED=false`, the API deliberately returns `503` before saving a submission. Enable it only in staging after configuring the verified Resend sender, API key, and team inbox; then rebuild the API and web containers with `docker compose up --build -d api web`. The form now reports this paused state explicitly and keeps rejected submissions editable. A network timeout remains retryable with the same idempotency key.

Start the private local stack:

```sh
docker compose up --build -d
docker compose ps
docker compose logs --tail=100 api migrate clamav
```

Open `http://localhost:8080/`. Database migrations run automatically before the API starts. Wait for ClamAV virus definitions to finish loading before testing document uploads. The `web` port binds to loopback only; PostgreSQL, the API, and ClamAV have no host-published ports.

## Querying records with pgAdmin

pgAdmin is an optional local-only database browser. It listens on `127.0.0.1` and connects using a dedicated PostgreSQL role that can read records but cannot insert, update, or delete them. Do not expose port 5050 or PostgreSQL port 5432 to the public internet.

1. Generate separate pgAdmin and read-only database credentials without printing them:

   ```sh
   npm run setup:pgadmin
   ```

   Open the ignored `.env` locally to retrieve `PGADMIN_DEFAULT_EMAIL`, `PGADMIN_DEFAULT_PASSWORD`, and `AUREX_DB_READONLY_PASSWORD`. Never share or commit them.

2. Start pgAdmin:

   ```sh
   docker compose --profile admin-tools up --build -d pgadmin
   docker compose ps
   ```

3. Open `http://localhost:5050` and sign in using the pgAdmin email and password from `.env`.
4. In pgAdmin, choose **Add New Server**. On **General**, use `AUREX Enquiries (read-only)` as the name. On **Connection**, enter:
   - Host: `db`
   - Port: `5432`
   - Maintenance database: `aurex`
   - Username: `aurex_readonly`
   - Password: the `AUREX_DB_READONLY_PASSWORD` value from `.env`
   - Leave **Save password** unchecked if you do not want pgAdmin to retain it.
5. Expand **Servers → AUREX Enquiries (read-only) → Databases → aurex → Schemas → public → Tables**. Use **Query Tool** for SQL, for example:

   ```sql
   SELECT reference, status, service_title, client_name, client_email, created_at
   FROM enquiries
   ORDER BY created_at DESC
   LIMIT 50;
   ```

On a VPS, keep pgAdmin bound to loopback and access it through an SSH tunnel, for example `ssh -L 5050:127.0.0.1:5050 operator@your-vps`, then open `http://localhost:5050` locally. Never publish pgAdmin or PostgreSQL directly to the internet. Enquiry data is confidential; access it only for authorized business purposes.

Create an administrator from an interactive terminal; the password prompt is not echoed:

```sh
docker compose exec -it api node server/admin-cli.mjs create
```

Sign in at `http://localhost:8080/enquiry-admin/`. Provision additional authorized administrators only from the VPS operator account. Do not create a shared staff login.

Operator account maintenance (password input is hidden):

```sh
docker compose exec -it api node server/admin-cli.mjs reset admin@example.com
docker compose exec api node server/admin-cli.mjs disable former-admin@example.com
docker compose exec api node server/admin-cli.mjs enable admin@example.com
```

Password resets and account disabling revoke active sessions. The last enabled administrator cannot be disabled.

## VPS and HTTPS deployment

Use an AUREX-controlled Linux VPS with Docker Compose. Point the staging hostname's DNS A/AAAA records to the VPS and allow inbound TCP ports 80 and 443. Do not change the live website's DNS until staging passes.

1. Clone this repository onto the VPS and create `.env` with `npm run setup:env`.
2. Set `AUREX_DOMAIN`, `PUBLIC_BASE_URL`, `AUREX_COOKIE_SECURE=true`, `AUREX_TRUST_PROXY_HOPS=2`, the verified Resend sender/key, and a private team/test inbox. Keep intake disabled.
3. Start the HTTPS reverse proxy profile:

   ```sh
   docker compose --profile public up --build -d
   docker compose ps
   docker compose logs --tail=100 caddy api migrate clamav
   ```

   Caddy obtains and renews the HTTPS certificate automatically. The application is still served by the same-origin AUREX web container; `/api/` is reverse-proxied internally.

4. Create an individual administrator account with the command above. Verify that sign-in is HTTPS-only, non-admin requests are rejected, and an admin can review and close a synthetic enquiry.
5. Configure a **staging** Resend sender and inbox, then enable `AUREX_INTAKE_ENABLED=true` only on staging. Submit a synthetic enquiry and verify its stable reference, PostgreSQL record, client acknowledgement, internal notification, staff review, audit events, status update, client message, and closure.
6. Test allowed and rejected documents, verify ClamAV scanning, and confirm unauthenticated document requests are denied. Test CSV filters/export and email retry behavior.
7. Review privacy notices, retention and backup procedures; obtain approval before changing production DNS or enabling public intake.

Do not expose container port 8080 to the Internet. The production reverse proxy is the only public entry point.

## Database and document operations

Migrations are versioned in `server/migrations/` and are applied by the one-shot `migrate` service. They are transactional and tracked in `schema_migrations`. Do not edit an applied migration; add a new numbered SQL migration.

Back up the PostgreSQL database and encrypted document volume together, encrypt backups off-host, and test restoration before launch. The backup contains personal and commercial information. Keep the `.env` encryption key in a separate secure backup; losing or replacing it without re-encrypting stored files makes those files unreadable.

`docker compose down` stops the services but preserves the database, upload, ClamAV, and Caddy volumes. **Do not use `docker compose down -v` on a live system.** Monitor VPS disk capacity, container health, PostgreSQL backups, ClamAV updates, and mail-job failures.

Set a documented retention schedule with AUREX's privacy contact and applicable Kenyan data-protection obligations before production. This implementation does not automatically delete enquiry records or uploaded documents.

## Verification

```sh
npm run typecheck
npm test
npm run build
docker compose config --quiet
docker compose build
```

The Docker integration test runs a disposable local PostgreSQL database and ClamAV scanner, stubs the Resend HTTP call, and exercises submission, reference generation, idempotency, encrypted document download, staff login, search/filter, status changes, internal notes, client messages, CSV export, email queue state, audit history, and closure:

```sh
docker compose --profile test run --build --rm api-test
```

The test service cleans its synthetic enquiry and admin account. Run `docker compose down` after testing to stop the local services while keeping their volumes. Live Resend delivery, the production VPS, real staff accounts, DNS/TLS issuance, backups, and the complete staging workflow must still be verified with AUREX-controlled accounts and infrastructure before launch.
