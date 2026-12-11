-- Additive rewards schema; run after identity, authentication and contribution restriction migrations.
-- In existing installations run this file explicitly before deploying the rewards endpoints.
BEGIN;
CREATE TABLE IF NOT EXISTS reward_tasks (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    slug text NOT NULL, title text NOT NULL, description text NOT NULL,
    action_url text, cooldown_seconds integer, active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT reward_tasks_cooldown_valid CHECK (cooldown_seconds IS NULL OR cooldown_seconds >= 3600)
);
CREATE UNIQUE INDEX IF NOT EXISTS reward_tasks_slug_uq ON reward_tasks(slug);
CREATE TABLE IF NOT EXISTS task_completions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    task_id uuid NOT NULL REFERENCES reward_tasks(id) ON DELETE RESTRICT,
    meatbag_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE,
    status text NOT NULL DEFAULT 'pending',
    proof text, submitted_at timestamptz NOT NULL DEFAULT now(),
    reviewed_at timestamptz, reviewed_by uuid REFERENCES meatbags(id) ON DELETE SET NULL,
    CONSTRAINT task_completions_status_valid CHECK (status IN ('pending','approved','rejected')),
    CONSTRAINT task_completions_proof_length CHECK (proof IS NULL OR length(proof) <= 2048)
);
CREATE INDEX IF NOT EXISTS task_completions_owner_task_idx ON task_completions(meatbag_id,task_id,submitted_at);
CREATE INDEX IF NOT EXISTS task_completions_status_idx ON task_completions(status,submitted_at);
-- DB backstop for one open submission per owner/task, including concurrent app instances.
CREATE UNIQUE INDEX IF NOT EXISTS task_completions_pending_uq ON task_completions(meatbag_id, task_id) WHERE status = 'pending';
CREATE TABLE IF NOT EXISTS reward_coupons (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    meatbag_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE,
    type text NOT NULL, task_completion_id uuid REFERENCES task_completions(id) ON DELETE SET NULL,
    issue_request_key uuid,
    created_at timestamptz NOT NULL DEFAULT now(), redeemed_at timestamptz,
    CONSTRAINT reward_coupons_type_valid CHECK (type = 'restore_high_ground')
);
CREATE INDEX IF NOT EXISTS reward_coupons_owner_idx ON reward_coupons(meatbag_id,created_at);
CREATE UNIQUE INDEX IF NOT EXISTS reward_coupons_completion_uq ON reward_coupons(task_completion_id);
-- Reapply safely when upgrading installations that already ran this migration.
ALTER TABLE reward_coupons ADD COLUMN IF NOT EXISTS issue_request_key uuid;
CREATE UNIQUE INDEX IF NOT EXISTS reward_coupons_issue_request_key_uq ON reward_coupons(issue_request_key);
CREATE TABLE IF NOT EXISTS reward_coupon_codes (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(), code_hash text NOT NULL,
    description text NOT NULL, reward_type text NOT NULL,
    redemptions_count integer NOT NULL DEFAULT 0,
    max_redemptions integer, max_per_owner integer,
    starts_at timestamptz, expires_at timestamptz, active boolean NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT reward_coupon_codes_hash_valid CHECK (code_hash ~ '^[a-f0-9]{64}$'),
    CONSTRAINT reward_coupon_codes_reward_valid CHECK (reward_type = 'restore_high_ground'),
    CONSTRAINT reward_coupon_codes_count_valid CHECK (redemptions_count >= 0),
    CONSTRAINT reward_coupon_codes_limits_valid CHECK ((max_redemptions IS NULL OR max_redemptions > 0) AND (max_per_owner IS NULL OR max_per_owner > 0)),
    CONSTRAINT reward_coupon_codes_dates_valid CHECK (starts_at IS NULL OR expires_at IS NULL OR expires_at > starts_at)
);
CREATE UNIQUE INDEX IF NOT EXISTS reward_coupon_codes_hash_uq ON reward_coupon_codes(code_hash);
CREATE TABLE IF NOT EXISTS reward_coupon_code_redemptions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    coupon_code_id uuid NOT NULL REFERENCES reward_coupon_codes(id) ON DELETE RESTRICT,
    meatbag_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE,
    coupon_id uuid NOT NULL REFERENCES reward_coupons(id) ON DELETE CASCADE,
    request_key uuid,
    redeemed_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS reward_coupon_code_redemptions_code_owner_idx ON reward_coupon_code_redemptions(coupon_code_id,meatbag_id);
CREATE UNIQUE INDEX IF NOT EXISTS reward_coupon_code_redemptions_coupon_uq ON reward_coupon_code_redemptions(coupon_id);
ALTER TABLE reward_coupon_code_redemptions ADD COLUMN IF NOT EXISTS request_key uuid;
CREATE UNIQUE INDEX IF NOT EXISTS reward_coupon_code_redemptions_request_key_uq ON reward_coupon_code_redemptions(request_key);
-- Preserve privacy deletion: personally linked reward artifacts must not block
-- deleting a Meatbag. Upgrade databases that ran an earlier version of this script.
DO $reward_fks$
DECLARE old_fk record;
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'reward_coupons'::regclass
            AND confrelid = 'task_completions'::regclass
            AND contype = 'f' AND confdeltype = 'n'
    ) THEN
        FOR old_fk IN
            SELECT conname FROM pg_constraint
            WHERE conrelid = 'reward_coupons'::regclass
                AND confrelid = 'task_completions'::regclass AND contype = 'f'
        LOOP
            EXECUTE format('ALTER TABLE reward_coupons DROP CONSTRAINT %I', old_fk.conname);
        END LOOP;
        ALTER TABLE reward_coupons
            ADD CONSTRAINT reward_coupons_task_completion_id_fkey
            FOREIGN KEY (task_completion_id) REFERENCES task_completions(id) ON DELETE SET NULL;
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'reward_coupon_code_redemptions'::regclass
            AND confrelid = 'reward_coupons'::regclass
            AND contype = 'f' AND confdeltype = 'c'
    ) THEN
        FOR old_fk IN
            SELECT conname FROM pg_constraint
            WHERE conrelid = 'reward_coupon_code_redemptions'::regclass
                AND confrelid = 'reward_coupons'::regclass AND contype = 'f'
        LOOP
            EXECUTE format('ALTER TABLE reward_coupon_code_redemptions DROP CONSTRAINT %I', old_fk.conname);
        END LOOP;
        ALTER TABLE reward_coupon_code_redemptions
            ADD CONSTRAINT reward_coupon_code_redemptions_coupon_id_fkey
            FOREIGN KEY (coupon_id) REFERENCES reward_coupons(id) ON DELETE CASCADE;
    END IF;
END;
$reward_fks$;

-- Upgrade installations that applied an earlier version; never decrease lifetime usage.
ALTER TABLE reward_coupon_codes ADD COLUMN IF NOT EXISTS redemptions_count integer NOT NULL DEFAULT 0;
UPDATE reward_coupon_codes c
SET redemptions_count = GREATEST(c.redemptions_count, (
    SELECT count(*)::integer FROM reward_coupon_code_redemptions r WHERE r.coupon_code_id = c.id
))
WHERE c.redemptions_count < (
    SELECT count(*)::integer FROM reward_coupon_code_redemptions r WHERE r.coupon_code_id = c.id
);
DO $rewards$ BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint
        WHERE conrelid = 'reward_coupon_codes'::regclass
          AND conname = 'reward_coupon_codes_count_valid'
    ) THEN
        ALTER TABLE reward_coupon_codes
        ADD CONSTRAINT reward_coupon_codes_count_valid CHECK (redemptions_count >= 0);
    END IF;
END; $rewards$;
INSERT INTO reward_tasks (slug,title,description,cooldown_seconds,action_url) VALUES
 ('connect-linkedin','Connect with the founder on LinkedIn','Connect with the Iron Bro founder on LinkedIn and request a coupon.',NULL,'https://www.linkedin.com/in/orlovn/'),
 ('follow-ironbro-x','Follow Iron Bro on X','Follow the official Iron Bro account on X.',NULL,NULL),
 ('share-linkedin','Share Iron Bro on LinkedIn','Share an original post about Iron Bro on LinkedIn, disclosing the reward.',604800,NULL),
 ('share-x','Share Iron Bro on X','Share an original post about Iron Bro on X, disclosing the reward.',604800,NULL),
 ('join-moltbook','Join Iron Bro Family on Moltbook','Ask your AI agent to join the Iron Bro Family community on Moltbook.',NULL,'https://www.moltbook.com/m/ironbrofamily')
ON CONFLICT (slug) DO NOTHING;
COMMIT;
-- New scope is only used by fresh superuser step-ups after migration has committed.
ALTER TYPE owner_superuser_scope ADD VALUE IF NOT EXISTS 'rewards:manage';
