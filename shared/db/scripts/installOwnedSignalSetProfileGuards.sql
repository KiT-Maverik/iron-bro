-- Required on fresh databases and after migrating legacy private sets into signal_sets.
-- A profile may reference any public set, but only its own private set.
-- FOR SHARE serializes profile-link writes against a publisher's visibility change.
CREATE OR REPLACE FUNCTION ironbro_review_profile_set_owner_guard()
RETURNS trigger LANGUAGE plpgsql AS $guard$
DECLARE
    set_visibility text;
    set_owner uuid;
BEGIN
    SELECT visibility, owner_user_id
      INTO set_visibility, set_owner
    FROM signal_sets
    WHERE id = NEW.set_id
    FOR SHARE;
    IF NOT FOUND OR (set_visibility = 'private' AND set_owner IS DISTINCT FROM NEW.user_id) THEN
        RAISE EXCEPTION 'Signal Set is not available to this Review Profile'
            USING ERRCODE = '23514', CONSTRAINT = 'review_profile_sets_private_owner_guard';
    END IF;
    RETURN NEW;
END;
$guard$;

DROP TRIGGER IF EXISTS review_profile_sets_owner_guard ON review_profile_sets;
CREATE TRIGGER review_profile_sets_owner_guard
    BEFORE INSERT OR UPDATE OF set_id, user_id ON review_profile_sets
    FOR EACH ROW EXECUTE FUNCTION ironbro_review_profile_set_owner_guard();

-- A currently public set may be linked from unrelated owners' Review Profiles.
-- Refuse privatization while such links exist; don't silently break their profiles.
CREATE OR REPLACE FUNCTION ironbro_signal_set_privacy_links_guard()
RETURNS trigger LANGUAGE plpgsql AS $guard$
BEGIN
    IF NEW.visibility = 'private' AND
       (OLD.visibility IS DISTINCT FROM NEW.visibility OR
        OLD.owner_user_id IS DISTINCT FROM NEW.owner_user_id) AND
       EXISTS (
           SELECT 1 FROM review_profile_sets
           WHERE set_id = NEW.id
             AND user_id IS DISTINCT FROM NEW.owner_user_id
       ) THEN
        RAISE EXCEPTION 'Public Signal Set is still used by another owner''s Review Profile'
            USING ERRCODE = '23514', CONSTRAINT = 'signal_sets_private_profile_links_guard';
    END IF;
    RETURN NEW;
END;
$guard$;

DROP TRIGGER IF EXISTS signal_sets_private_profile_links_guard ON signal_sets;
CREATE TRIGGER signal_sets_private_profile_links_guard
    BEFORE UPDATE OF visibility, owner_user_id ON signal_sets
    FOR EACH ROW EXECUTE FUNCTION ironbro_signal_set_privacy_links_guard();
