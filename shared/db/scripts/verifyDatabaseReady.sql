-- Read-only readiness check: normal startup must NEVER re-run fresh bootstrap.
-- Fully initialized DB required; any partial or missing schema/trigger fails closed.
DO $owner$
DECLARE required text;
BEGIN
    FOREACH required IN ARRAY ARRAY[
        'users','ironbros','meatbags','agent_credentials','human_stepups',
        'registration_drafts','registration_used_x_posts','registration_funnel_daily','registration_actions',
        'meatbag_passwords','meatbag_sessions','meatbag_login_otps','meatbag_auth_rates',
        'agent_web_sessions','meatbag_auth_mail_outbox','account_key_actions',
        'signals','signal_revisions','signal_category_counters','sources','signal_sources',
        'signal_proposal_sources','review_profiles','threshold_policies','threshold_rules','review_sessions','review_agent_assignments','review_session_signals',
        'signal_deliveries','signal_delivery_owner_keys','review_ci_tokens','review_checks','technology_aliases',
        'review_session_statistics','review_lifecycle_intents'
    ] LOOP
        IF to_regclass(required) IS NULL THEN
            RAISE EXCEPTION 'Incomplete Iron Bro database: missing table %', required;
        END IF;
    END LOOP;
    IF NOT EXISTS (
        SELECT 1 FROM pg_index i
        WHERE i.indexrelid = to_regclass('ironbros_owner_meatbag_uq')
          AND i.indrelid = to_regclass('ironbros')
          AND i.indisunique AND i.indisvalid AND i.indisready
    ) THEN
        RAISE EXCEPTION 'One-Meatbag-to-one-Iron-Bro ownership constraint missing; run migrateIronbroOwnership.sql';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('signal_sets')
          AND a.attname = 'type'
          AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('signal_sets')
          AND c.conname = 'signal_sets_type_valid'
          AND c.contype = 'c' AND c.convalidated
    ) THEN
        RAISE EXCEPTION 'Incomplete Iron Bro database: signal_sets.type must be NOT NULL with the signal_sets_type_valid CHECK constraint; apply migrateSignalSetType.sql explicitly';
    END IF;
    -- Signals must have a persisted, immutable published version before issuance.
    IF EXISTS (SELECT 1 FROM signals WHERE published_revision_id IS NULL)
      OR NOT EXISTS (SELECT 1 FROM pg_constraint
          WHERE conrelid = to_regclass('signals') AND conname = 'signals_published_revision_fk')
      OR NOT EXISTS (SELECT 1 FROM pg_constraint
          WHERE conrelid = to_regclass('review_checks') AND conname = 'review_checks_revision_signal_fk')
    THEN
        RAISE EXCEPTION 'Signal revisions not installed; apply migrateSignalRevisions.sql';
    END IF;
    -- Prelaunch contract: every review is frozen; no synthetic historical sessions.
    IF EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('review_sessions') AND a.attname = 'is_synthetic_legacy'
          AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('review_sessions') AND a.attname = 'selection_snapshot'
          AND a.attnotnull AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('review_checks') AND a.attname = 'signal_revision_id'
          AND a.attnotnull AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('review_sessions')
          AND c.conname = 'logical_reviews_selection_snapshot_object'
          AND c.contype = 'c' AND c.convalidated
    ) THEN
        RAISE EXCEPTION 'Prelaunch review contract incomplete; apply migrateRemovePrelaunchLegacy.sql';
    END IF;
    -- Review Profile column and owner-bound membership upgrade must be complete.
    IF to_regclass('review_profile_sets') IS NULL
      OR EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('review_profiles')
           AND attname='config' AND attnum>0 AND NOT attisdropped)
      OR (SELECT count(*) FROM pg_attribute WHERE attrelid=to_regclass('review_profiles')
           AND attname IN ('categories','areas','architecture_styles','languages','frameworks',
                'runtimes','ecosystems','tools','agent_environments')
           AND attnum>0 AND NOT attisdropped AND attnotnull AND attndims=1) <> 9
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('review_profiles')
           AND attname='categories' AND atttypid=to_regtype('signal_primary_category[]') AND attnotnull)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('review_profiles')
           AND attname='areas' AND atttypid=to_regtype('signal_area[]') AND attnotnull)
      OR (SELECT count(*) FROM pg_attribute WHERE attrelid=to_regclass('review_profiles')
           AND attname IN ('default_mode','default_batch_size')
           AND attnum>0 AND NOT attisdropped) <> 2
      OR (SELECT count(*) FROM pg_constraint WHERE conrelid=to_regclass('review_profile_sets')
           AND conname IN ('review_profile_sets_owner_profile_fk',
                'review_profile_sets_set_id_signal_sets_id_fk') AND convalidated) <> 2
      OR NOT EXISTS (SELECT 1 FROM pg_index WHERE indexrelid =
           to_regclass('review_profile_sets_profile_set_uq')
           AND indisunique AND indisvalid AND indisready)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('review_profile_sets')
           AND attname='set_id' AND attnotnull AND NOT attisdropped)
      OR EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid=to_regclass('review_profile_sets')
           AND attname IN ('public_set_id','private_set_id') AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger
           WHERE tgrelid=to_regclass('review_profile_sets')
           AND tgname='review_profile_sets_owner_guard' AND tgenabled IN ('O','A') AND NOT tgisinternal)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger
           WHERE tgrelid=to_regclass('signal_sets')
           AND tgname='signal_sets_private_profile_links_guard' AND tgenabled IN ('O','A') AND NOT tgisinternal)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger
           WHERE tgrelid=to_regclass('review_profiles')
           AND tgname='review_profiles_validate_facets_before_write'
           AND tgenabled IN ('O','A') AND NOT tgisinternal)
    THEN
        RAISE EXCEPTION 'Review Profile relational schema incomplete: apply migrateReviewProfileRelationalFilters.sql';
    END IF;
    -- Every delivery must have exactly one session-owned account identity.
    IF EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('signal_deliveries') AND a.attname = 'user_id'
          AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('signal_deliveries') AND a.attname = 'review_session_id'
          AND a.attnotnull AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('signal_deliveries')
          AND c.confrelid = to_regclass('review_sessions')
          AND c.contype = 'f' AND c.confdeltype = 'c' AND c.convalidated
    ) THEN
        RAISE EXCEPTION 'Incomplete session-only delivery ownership; run migrateDeliverySessionOwnership.sql';
    END IF;
    -- Retired report-note columns must not survive a partially deployed upgrade.
    IF EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('review_checks')
          AND a.attname IN ('user_note', 'signal_feedback_note')
          AND a.attnum > 0 AND NOT a.attisdropped
    ) THEN
        RAISE EXCEPTION 'Legacy review note columns remain; apply migrateReviewNotesRemoval.sql before starting the new backend';
    END IF;
    -- Report minimization must erase the old company column.
    IF EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('signal_deliveries')
          AND a.attname = 'company' AND a.attnum > 0 AND NOT a.attisdropped
    ) THEN
        RAISE EXCEPTION 'Legacy company disclosure column still present; apply migrateReportDataMinimization.sql explicitly';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid = to_regclass('review_checks')
          AND a.attname = 'model_provenance'
          AND a.atttypid = 'jsonb'::regtype
          AND a.attnum > 0 AND NOT a.attisdropped
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('review_checks')
          AND c.conname = 'review_checks_model_provenance_object'
          AND c.contype = 'c' AND c.convalidated
    ) THEN
        RAISE EXCEPTION 'Model provenance migration missing; apply migrateCheckModelProvenance.sql';
    END IF;
    -- Personal reporter profiles must be absent after the irreversible contract migration.
    IF to_regclass('reporter_profiles') IS NOT NULL THEN
        RAISE EXCEPTION 'Legacy personal reporter profiles remain; apply migrateRemoveReporterProfilesContract.sql after the privacy expand rollout';
    END IF;
    IF NOT EXISTS (
        SELECT 1 FROM pg_attribute a WHERE a.attrelid = to_regclass('signal_publication_proposals')
        AND a.attname = 'credited_ironbro_user_id' AND a.attnum > 0 AND NOT a.attisdropped
    ) THEN
        RAISE EXCEPTION 'Agent attribution column is missing: run migrateRemoveReporterProfilesExpand.sql';
    END IF;
    -- Retired null-only human reporter JSON is not part of the current schema.
    IF EXISTS (
        SELECT 1 FROM pg_attribute a
        WHERE a.attrelid IN (to_regclass('signals'), to_regclass('signal_proposals'))
          AND a.attname = 'reporter' AND a.attnum > 0 AND NOT a.attisdropped
    ) THEN
        RAISE EXCEPTION 'Legacy reporter columns remain; apply migrateRemovePrelaunchLegacy.sql';
    END IF;
    IF EXISTS (SELECT 1 FROM pg_attribute a WHERE a.attrelid=to_regclass('platform_feedback')
        AND a.attname='reporter_profile_user_id' AND a.attnum>0 AND NOT a.attisdropped) THEN
        RAISE EXCEPTION 'Legacy platform feedback identity link remains; apply migrateRemoveReporterProfilesContract.sql';
    END IF;
    -- New reports and catalog projections require the additive verdict-consensus upgrade.
    FOREACH required IN ARRAY ARRAY[
        'review_checks:agent_suggested_verdict',
        'signals:consensus_score',
        'signal_sets:consensus_score'
    ] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_attribute a
            WHERE a.attrelid = to_regclass(split_part(required, ':', 1))
              AND a.attname = split_part(required, ':', 2)
              AND a.attnum > 0 AND NOT a.attisdropped
        ) THEN
            RAISE EXCEPTION 'Incomplete verdict Consensus migration: %', required;
        END IF;
    END LOOP;
    -- Require the new positive-only agent recommendation constraints.
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('review_checks')
          AND c.conname = 'review_checks_agent_suggested_verdict_valid'
          AND c.convalidated AND pg_get_constraintdef(c.oid) LIKE '%fix-now%'
          AND pg_get_constraintdef(c.oid) LIKE '%put-in-backlog%'
          AND pg_get_constraintdef(c.oid) LIKE '%too-expensive-to-fix%'
    ) OR NOT EXISTS (
        SELECT 1 FROM pg_constraint c
        WHERE c.conrelid = to_regclass('review_checks')
          AND c.conname = 'review_checks_agent_suggested_verdict_checked'
          AND c.convalidated AND pg_get_constraintdef(c.oid) LIKE '%suspected%'
          AND pg_get_constraintdef(c.oid) LIKE '%withheld%'
    ) THEN
        RAISE EXCEPTION 'Incomplete agent recommendation schema upgrade; rerun migrateAgentVerdictConsensus.sql';
    END IF;
    -- Fail closed on partially migrated derived score columns.
    FOREACH required IN ARRAY ARRAY[
        'signals:weight:integer',
        'signals:rating:double precision',
        'signals:performance_score:double precision',
        'signal_sets:weight:double precision',
        'signal_sets:rating:double precision',
        'signal_sets:performance_score:double precision'
    ] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_attribute a
            WHERE a.attrelid = to_regclass(split_part(required, ':', 1))
              AND a.attname = split_part(required, ':', 2)
              AND a.attnum > 0 AND NOT a.attisdropped AND a.attnotnull
              AND format_type(a.atttypid, a.atttypmod) = split_part(required, ':', 3)
        ) THEN
            RAISE EXCEPTION 'Incomplete Iron Bro database: missing/incompatible score column %', required;
        END IF;
    END LOOP;
    FOREACH required IN ARRAY ARRAY[
        'signals:signals_publish_revision_after_write',
        'signal_revisions:signal_revisions_immutable_before_write',
        'signal_sources:signal_sources_publish_revision_after_write',
        'sources:sources_publish_revision_after_write',
        'signals:signals_allocate_index_before_insert',
        'signals:signals_immutable_address_before_update',
        'review_sessions:review_sessions_profile_owner_before_write',
        'review_sessions:review_sessions_immutable_owner_before_update',
        'review_agent_assignments:review_agent_assignments_partition_before_write',
        'review_profiles:review_profiles_immutable_owner_before_update',
        'sources:sources_acquire_scoring_lock_before_write',
        'sources:sources_validate_affiliations_before_write',
        'sources:sources_affiliations_changed_after_write',
        'signal_sources:signal_sources_acquire_scoring_lock_before_write',
        'signal_sources:signal_sources_affiliations_changed_after_write',
        'signal_sets:signal_sets_guard_affiliations_delete',
        'signal_deliveries:signal_deliveries_owner_key_check',
        'signal_deliveries:signal_deliveries_profile_owner_before_write',
        'signal_delivery_owner_keys:signal_delivery_owner_keys_integrity_check',
        'signal_delivery_owner_keys:signal_delivery_owner_keys_delete_check',
        'review_ci_tokens:review_ci_tokens_owner_before_write'
    ] LOOP
        IF NOT EXISTS (
            SELECT 1 FROM pg_trigger tr
            WHERE tr.tgrelid = to_regclass(split_part(required, ':', 1))
              AND tr.tgname = split_part(required, ':', 2)
              AND tr.tgenabled <> 'D'
              AND NOT tr.tgisinternal
              AND (tr.tgname NOT IN (
                  'sources_acquire_scoring_lock_before_write',
                  'signal_sources_acquire_scoring_lock_before_write'
              ) OR (tr.tgtype & 1) = 0)
        ) THEN
            RAISE EXCEPTION 'Incomplete Iron Bro database: missing/disabled trigger %', required;
        END IF;
    END LOOP;
END;
$owner$;

-- Mandatory live+anonymous scoring/retention readiness, including on fresh boot.
DO $review_privacy$
BEGIN
    IF to_regclass('anonymous_review_checks') IS NULL
      OR to_regclass('review_anonymization_consents') IS NULL
      OR to_regclass('review_anonymization_receipts') IS NULL
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='review_checks'::regclass
           AND attname='served_on' AND atttypid='date'::regtype AND attnotnull AND attnum>0 AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='anonymous_review_checks'::regclass
           AND attname='signal_revision_id' AND attnotnull AND attnum>0 AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='ironbros'::regclass
           AND attname='anonymization_delay' AND attnum>0 AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='review_sessions'::regclass
           AND attname='closed_at' AND attnum>0 AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_attribute WHERE attrelid='review_sessions'::regclass
           AND attname='anonymize_at' AND attnum>0 AND NOT attisdropped)
      OR NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgrelid='review_sessions'::regclass
           AND tgname='review_sessions_snapshot_anonymization' AND tgenabled <> 'D')
      OR position('anonymous_review_checks' in
          coalesce(pg_get_viewdef(to_regclass('signal_revision_check_counts')), '')) = 0
    THEN
        RAISE EXCEPTION 'Review anonymization readiness incomplete; apply migrateReviewAnonymization.sql';
    END IF;
END $review_privacy$;
