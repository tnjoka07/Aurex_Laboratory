CREATE TABLE enquiry_counters (
  year integer NOT NULL,
  service_code text NOT NULL,
  last_sequence integer NOT NULL CHECK (last_sequence > 0),
  PRIMARY KEY (year, service_code)
);

CREATE TABLE enquiries (
  id uuid PRIMARY KEY,
  reference text NOT NULL UNIQUE,
  request_key uuid NOT NULL UNIQUE,
  service_code text NOT NULL,
  service_title text NOT NULL,
  status text NOT NULL DEFAULT 'New'
    CHECK (status IN ('New', 'In review', 'Awaiting client', 'Closed')),
  client_name text NOT NULL,
  client_email text NOT NULL,
  client_company text NOT NULL DEFAULT '',
  client_role text NOT NULL DEFAULT '',
  client_phone text NOT NULL DEFAULT '',
  client_country text NOT NULL,
  details jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX enquiries_created_at_idx ON enquiries (created_at DESC);
CREATE INDEX enquiries_status_created_at_idx ON enquiries (status, created_at DESC);
CREATE INDEX enquiries_service_created_at_idx ON enquiries (service_code, created_at DESC);
CREATE INDEX enquiries_client_email_idx ON enquiries (lower(client_email));

CREATE TABLE admin_users (
  id uuid PRIMARY KEY,
  email text NOT NULL,
  password_hash text NOT NULL,
  enabled boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  last_login_at timestamptz
);

CREATE UNIQUE INDEX admin_users_email_lower_idx ON admin_users (lower(email));

CREATE TABLE admin_sessions (
  token_hash char(64) PRIMARY KEY,
  admin_id uuid NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  expires_at timestamptz NOT NULL,
  user_agent text NOT NULL DEFAULT ''
);

CREATE INDEX admin_sessions_expiry_idx ON admin_sessions (expires_at);

CREATE TABLE audit_events (
  id bigserial PRIMARY KEY,
  enquiry_id uuid REFERENCES enquiries (id) ON DELETE SET NULL,
  actor_id uuid REFERENCES admin_users (id) ON DELETE SET NULL,
  actor_type text NOT NULL CHECK (actor_type IN ('system', 'admin')),
  action text NOT NULL,
  details jsonb NOT NULL DEFAULT '{}'::jsonb,
  ip_address inet,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX audit_events_enquiry_created_idx ON audit_events (enquiry_id, created_at DESC);
CREATE INDEX audit_events_created_idx ON audit_events (created_at DESC);

CREATE TABLE enquiry_documents (
  id uuid PRIMARY KEY,
  enquiry_id uuid NOT NULL REFERENCES enquiries (id) ON DELETE CASCADE,
  original_name text NOT NULL,
  content_type text NOT NULL CHECK (content_type IN ('application/pdf', 'image/jpeg', 'image/png')),
  encrypted_file_name text NOT NULL UNIQUE,
  file_size integer NOT NULL CHECK (file_size > 0 AND file_size <= 2097152),
  sha256 char(64) NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX enquiry_documents_enquiry_idx ON enquiry_documents (enquiry_id);

CREATE TABLE email_jobs (
  id uuid PRIMARY KEY,
  enquiry_id uuid NOT NULL REFERENCES enquiries (id) ON DELETE CASCADE,
  kind text NOT NULL CHECK (kind IN ('acknowledgement', 'internal_notification', 'staff_message')),
  recipient text NOT NULL,
  subject text NOT NULL,
  text_body text NOT NULL,
  status text NOT NULL DEFAULT 'queued'
    CHECK (status IN ('queued', 'sending', 'sent', 'failed')),
  attempts integer NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  last_error text,
  sending_started_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now(),
  sent_at timestamptz
);

CREATE INDEX email_jobs_queue_idx ON email_jobs (next_attempt_at, created_at)
  WHERE status IN ('queued', 'sending');
CREATE INDEX email_jobs_enquiry_idx ON email_jobs (enquiry_id, created_at);

