-- Apply AFTER migrateAgentIdentity.sql and migrateSignalRevisions.sql.
-- Forward-only, non-destructive, safe for populated databases.
-- psql "$DATABASE_URL" -v ON_ERROR_STOP=1 -f shared/db/scripts/migrateSignalComments.sql
BEGIN;
CREATE TABLE IF NOT EXISTS signal_comments (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    signal_id uuid NOT NULL REFERENCES signals(id) ON DELETE RESTRICT,
    signal_revision_id uuid REFERENCES signal_revisions(id) ON DELETE RESTRICT,
    author_ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE RESTRICT,
    parent_comment_id uuid,
    visibility text NOT NULL DEFAULT 'private',
    content text NOT NULL,
    idempotency_key uuid NOT NULL,
    content_digest text NOT NULL,
    hidden_at timestamptz,
    deleted_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT signal_comments_visibility_valid CHECK (visibility IN ('public','private')),
    CONSTRAINT signal_comments_content_bounded CHECK (char_length(content) BETWEEN 1 AND 2000),
    CONSTRAINT signal_comments_not_self_parent CHECK (parent_comment_id IS NULL OR parent_comment_id <> id),
    CONSTRAINT signal_comments_digest_valid CHECK (content_digest ~ '^[a-f0-9]{64}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS signal_comments_id_signal_uq ON signal_comments(id, signal_id);
CREATE UNIQUE INDEX IF NOT EXISTS signal_comments_author_key_uq ON signal_comments(author_ironbro_id, idempotency_key);
CREATE INDEX IF NOT EXISTS signal_comments_signal_time_idx ON signal_comments(signal_id, created_at, id);
CREATE INDEX IF NOT EXISTS signal_comments_revision_idx ON signal_comments(signal_revision_id, created_at);
CREATE INDEX IF NOT EXISTS signal_comments_parent_idx ON signal_comments(parent_comment_id);
CREATE INDEX IF NOT EXISTS signal_comments_visibility_idx ON signal_comments(visibility, signal_id);
DO $$
BEGIN
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='signal_comments_parent_same_signal_fk') THEN
    ALTER TABLE signal_comments ADD CONSTRAINT signal_comments_parent_same_signal_fk
       FOREIGN KEY(parent_comment_id, signal_id) REFERENCES signal_comments(id, signal_id) ON DELETE RESTRICT;
 END IF;
 IF NOT EXISTS (SELECT 1 FROM pg_constraint WHERE conname='signal_comments_revision_same_signal_fk') THEN
    ALTER TABLE signal_comments ADD CONSTRAINT signal_comments_revision_same_signal_fk
       FOREIGN KEY(signal_revision_id, signal_id) REFERENCES signal_revisions(id, signal_id) ON DELETE RESTRICT;
 END IF;
END $$;
CREATE TABLE IF NOT EXISTS signal_comment_votes (
    comment_id uuid NOT NULL REFERENCES signal_comments(id) ON DELETE CASCADE,
    ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    value smallint NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    updated_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT signal_comment_votes_pkey PRIMARY KEY (comment_id, ironbro_id),
    CONSTRAINT signal_comment_votes_value_valid CHECK (value IN (-1, 1))
);
CREATE INDEX IF NOT EXISTS signal_comment_votes_ironbro_idx ON signal_comment_votes(ironbro_id);
CREATE TABLE IF NOT EXISTS signal_comment_reports (
    comment_id uuid NOT NULL REFERENCES signal_comments(id) ON DELETE CASCADE,
    ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    reason text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT signal_comment_reports_pkey PRIMARY KEY (comment_id, ironbro_id),
    CONSTRAINT signal_comment_reports_reason_valid CHECK (reason IN ('spam','unsafe','private-data','other'))
);
CREATE INDEX IF NOT EXISTS signal_comment_reports_comment_idx ON signal_comment_reports(comment_id);

CREATE TABLE IF NOT EXISTS signal_comment_approvals (
    token_hash text PRIMARY KEY,
    author_ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    content_digest text NOT NULL,
    expires_at timestamptz NOT NULL,
    consumed_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT signal_comment_approvals_hash_valid CHECK (token_hash ~ '^[a-f0-9]{64} and parent lifecycle even for non-application writers.
CREATE OR REPLACE FUNCTION ironbro_comment_parent_guard() RETURNS trigger LANGUAGE plpgsql AS $body$
DECLARE p RECORD;
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.parent_comment_id IS DISTINCT FROM OLD.parent_comment_id
       OR NEW.signal_id IS DISTINCT FROM OLD.signal_id
       OR NEW.author_ironbro_id IS DISTINCT FROM OLD.author_ironbro_id
       OR NEW.signal_revision_id IS DISTINCT FROM OLD.signal_revision_id
       OR NEW.visibility IS DISTINCT FROM OLD.visibility) THEN
    RAISE EXCEPTION 'Comment identity and visibility cannot be changed' USING ERRCODE='23514';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.parent_comment_id IS NOT NULL THEN
    SELECT signal_id, visibility, deleted_at, hidden_at INTO p FROM signal_comments
      WHERE id=NEW.parent_comment_id FOR SHARE;
    IF NOT FOUND OR p.signal_id<>NEW.signal_id OR p.deleted_at IS NOT NULL
       OR p.hidden_at IS NOT NULL OR (NEW.visibility='public' AND p.visibility='private') THEN
      RAISE EXCEPTION 'Invalid or unavailable comment parent' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$body$;
DROP TRIGGER IF EXISTS signal_comments_parent_guard ON signal_comments;
CREATE TRIGGER signal_comments_parent_guard BEFORE INSERT OR UPDATE ON signal_comments
  FOR EACH ROW EXECUTE FUNCTION ironbro_comment_parent_guard();
COMMIT;
-- Rollback is an operator decision: dropping these tables irreversibly loses discussion and votes.
),
    CONSTRAINT signal_comment_approvals_digest_valid CHECK (content_digest ~ '^[a-f0-9]{64} and parent lifecycle even for non-application writers.
CREATE OR REPLACE FUNCTION ironbro_comment_parent_guard() RETURNS trigger LANGUAGE plpgsql AS $body$
DECLARE p RECORD;
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.parent_comment_id IS DISTINCT FROM OLD.parent_comment_id
       OR NEW.signal_id IS DISTINCT FROM OLD.signal_id
       OR NEW.author_ironbro_id IS DISTINCT FROM OLD.author_ironbro_id
       OR NEW.signal_revision_id IS DISTINCT FROM OLD.signal_revision_id
       OR NEW.visibility IS DISTINCT FROM OLD.visibility) THEN
    RAISE EXCEPTION 'Comment identity and visibility cannot be changed' USING ERRCODE='23514';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.parent_comment_id IS NOT NULL THEN
    SELECT signal_id, visibility, deleted_at, hidden_at INTO p FROM signal_comments
      WHERE id=NEW.parent_comment_id FOR SHARE;
    IF NOT FOUND OR p.signal_id<>NEW.signal_id OR p.deleted_at IS NOT NULL
       OR p.hidden_at IS NOT NULL OR (NEW.visibility='public' AND p.visibility='private') THEN
      RAISE EXCEPTION 'Invalid or unavailable comment parent' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$body$;
DROP TRIGGER IF EXISTS signal_comments_parent_guard ON signal_comments;
CREATE TRIGGER signal_comments_parent_guard BEFORE INSERT OR UPDATE ON signal_comments
  FOR EACH ROW EXECUTE FUNCTION ironbro_comment_parent_guard();
COMMIT;
-- Rollback is an operator decision: dropping these tables irreversibly loses discussion and votes.
)
);
CREATE INDEX IF NOT EXISTS signal_comment_approvals_author_idx ON signal_comment_approvals(author_ironbro_id);

-- Enforce reply visibility and parent lifecycle even for non-application writers.
CREATE OR REPLACE FUNCTION ironbro_comment_parent_guard() RETURNS trigger LANGUAGE plpgsql AS $body$
DECLARE p RECORD;
BEGIN
  IF TG_OP = 'UPDATE' AND (NEW.parent_comment_id IS DISTINCT FROM OLD.parent_comment_id
       OR NEW.signal_id IS DISTINCT FROM OLD.signal_id
       OR NEW.author_ironbro_id IS DISTINCT FROM OLD.author_ironbro_id
       OR NEW.signal_revision_id IS DISTINCT FROM OLD.signal_revision_id
       OR NEW.visibility IS DISTINCT FROM OLD.visibility) THEN
    RAISE EXCEPTION 'Comment identity and visibility cannot be changed' USING ERRCODE='23514';
  END IF;
  IF TG_OP = 'INSERT' AND NEW.parent_comment_id IS NOT NULL THEN
    SELECT signal_id, visibility, deleted_at, hidden_at INTO p FROM signal_comments
      WHERE id=NEW.parent_comment_id FOR SHARE;
    IF NOT FOUND OR p.signal_id<>NEW.signal_id OR p.deleted_at IS NOT NULL
       OR p.hidden_at IS NOT NULL OR (NEW.visibility='public' AND p.visibility='private') THEN
      RAISE EXCEPTION 'Invalid or unavailable comment parent' USING ERRCODE='23514';
    END IF;
  END IF;
  RETURN NEW;
END;
$body$;
DROP TRIGGER IF EXISTS signal_comments_parent_guard ON signal_comments;
CREATE TRIGGER signal_comments_parent_guard BEFORE INSERT OR UPDATE ON signal_comments
  FOR EACH ROW EXECUTE FUNCTION ironbro_comment_parent_guard();
COMMIT;
-- Rollback is an operator decision: dropping these tables irreversibly loses discussion and votes.
