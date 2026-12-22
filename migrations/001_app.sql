-- Nexolary app tables. Auth tables (user, session, account, verification, twoFactor)
-- are created by better-auth's migration step in server/migrate.ts.

CREATE TABLE IF NOT EXISTS staff (
  user_id      text PRIMARY KEY,
  role         text NOT NULL CHECK (role IN ('owner','sales','editor','analyst')),
  display_name text NOT NULL,
  active       boolean NOT NULL DEFAULT true,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS lead (
  id                 text PRIMARY KEY,
  receipt            text NOT NULL UNIQUE,
  attempt_key        text NOT NULL UNIQUE,
  payload_hash       text NOT NULL,
  locale             text NOT NULL,
  reply_language     text NOT NULL,
  market             text NOT NULL,
  name               text NOT NULL,
  company            text NOT NULL DEFAULT '',
  service            text NOT NULL,
  channel            text NOT NULL,
  email              text NOT NULL DEFAULT '',
  phone_e164         text NOT NULL DEFAULT '',
  tools              text NOT NULL DEFAULT '',
  notes              text NOT NULL DEFAULT '',
  contact_time       text NOT NULL,
  timezone           text NOT NULL,
  ctx_service        text,
  ctx_demo           text,
  ctx_industry       text,
  ctx_src            text,
  stage              text NOT NULL DEFAULT 'new'
                     CHECK (stage IN ('new','contacted','qualified','meeting','proposal_sent','won','lost')),
  assignee           text REFERENCES staff(user_id),
  next_action        text NOT NULL DEFAULT '',
  next_action_at     timestamptz,
  possible_duplicate boolean NOT NULL DEFAULT false,
  version            integer NOT NULL DEFAULT 1,
  created_at         timestamptz NOT NULL DEFAULT now(),
  updated_at         timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lead_stage_idx ON lead (stage, created_at DESC);
CREATE INDEX IF NOT EXISTS lead_assignee_idx ON lead (assignee);
CREATE INDEX IF NOT EXISTS lead_email_idx ON lead (lower(email));
CREATE INDEX IF NOT EXISTS lead_phone_idx ON lead (phone_e164);

CREATE TABLE IF NOT EXISTS lead_event (
  id         bigserial PRIMARY KEY,
  lead_id    text NOT NULL REFERENCES lead(id) ON DELETE CASCADE,
  actor      text,
  kind       text NOT NULL,
  detail     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS lead_event_lead_idx ON lead_event (lead_id, created_at);

CREATE TABLE IF NOT EXISTS lead_note (
  id         bigserial PRIMARY KEY,
  lead_id    text NOT NULL REFERENCES lead(id) ON DELETE CASCADE,
  author     text NOT NULL REFERENCES staff(user_id),
  body       text NOT NULL CHECK (length(body) BETWEEN 1 AND 4000),
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS consent_record (
  id           bigserial PRIMARY KEY,
  lead_id      text NOT NULL REFERENCES lead(id) ON DELETE CASCADE,
  kind         text NOT NULL CHECK (kind IN ('privacy_ack','marketing')),
  granted      boolean NOT NULL,
  text_version text NOT NULL,
  locale       text NOT NULL,
  created_at   timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS notification_job (
  id           bigserial PRIMARY KEY,
  lead_id      text NOT NULL REFERENCES lead(id) ON DELETE CASCADE,
  kind         text NOT NULL,
  status       text NOT NULL DEFAULT 'queued' CHECK (status IN ('queued','sending','sent','retry','blocked')),
  attempts     integer NOT NULL DEFAULT 0,
  max_attempts integer NOT NULL DEFAULT 5,
  next_at      timestamptz NOT NULL DEFAULT now(),
  lease_until  timestamptz,
  last_error   text,
  sent_at      timestamptz,
  created_at   timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS job_due_idx ON notification_job (status, next_at);

CREATE TABLE IF NOT EXISTS audit_event (
  id         bigserial PRIMARY KEY,
  actor      text,
  action     text NOT NULL,
  target     text,
  detail     jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS content_revision (
  id          bigserial PRIMARY KEY,
  locale      text NOT NULL,
  key         text NOT NULL,
  value       text NOT NULL,
  status      text NOT NULL DEFAULT 'draft' CHECK (status IN ('draft','approved','rolled_back')),
  author      text NOT NULL,
  approved_by text,
  created_at  timestamptz NOT NULL DEFAULT now(),
  approved_at timestamptz
);

CREATE TABLE IF NOT EXISTS event (
  id         bigserial PRIMARY KEY,
  name       text NOT NULL,
  locale     text,
  dims       jsonb NOT NULL DEFAULT '{}'::jsonb,
  day        date NOT NULL DEFAULT current_date,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS event_day_idx ON event (day, name);

CREATE TABLE IF NOT EXISTS intake_throttle (
  bucket     text NOT NULL,
  window_at  timestamptz NOT NULL,
  hits       integer NOT NULL DEFAULT 0,
  PRIMARY KEY (bucket, window_at)
);

CREATE TABLE IF NOT EXISTS dev_mail (
  id         bigserial PRIMARY KEY,
  to_addr    text NOT NULL,
  subject    text NOT NULL,
  body       text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
