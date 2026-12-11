-- PR #249: forward-only, additive migration for encrypted, short-lived key-delivery receipts.
-- Apply after migrateAgentIdentity.sql and migrateMeatbagAuth.sql, before enabling account routes.
BEGIN;
CREATE TABLE IF NOT EXISTS account_key_actions (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_meatbag_id uuid NOT NULL REFERENCES meatbags(id) ON DELETE CASCADE,
    ironbro_id uuid NOT NULL REFERENCES ironbros(user_id) ON DELETE CASCADE,
    idempotency_key uuid NOT NULL,
    action text NOT NULL,
    payload_hash text NOT NULL,
    credential_id uuid REFERENCES agent_credentials(id) ON DELETE SET NULL,
    sealed_key text,
    expires_at timestamptz,
    acknowledged_at timestamptz,
    created_at timestamptz NOT NULL DEFAULT now(),
    CONSTRAINT account_key_actions_action_valid CHECK (action IN ('generate', 'rotate', 'revoke')),
    CONSTRAINT account_key_actions_payload_hash_valid CHECK (payload_hash ~ '^[a-f0-9]{64}$')
);
CREATE UNIQUE INDEX IF NOT EXISTS account_key_actions_idempotency_uq
    ON account_key_actions(owner_meatbag_id, idempotency_key);
CREATE INDEX IF NOT EXISTS account_key_actions_expiry_idx ON account_key_actions(expires_at);
COMMIT;
