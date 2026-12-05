import { sql } from 'drizzle-orm';
import { Signals_Table } from '@iron-bro/db/restricted';
import type { SignalReporter } from '@iron-bro/db/safe';

/**
 * Legacy published signal snapshots can contain real names and LinkedIn IDs.
 * A profile linked by reporter_user_id is now pseudonymous until that human
 * explicitly acknowledges personal disclosure on the website.
 *
 * Unlinked editorial attribution is independent historical public content.
 * Never expose internal reporter_user_id, the consent timestamp, or review data.
 */
export const consentAwareSignalReporter = sql<SignalReporter | null>`
    CASE WHEN ${Signals_Table.reporterUserId} IS NOT NULL AND EXISTS (
        SELECT 1 FROM reporter_profiles AS privacy_profile
        WHERE privacy_profile.user_id = ${Signals_Table.reporterUserId}
          AND privacy_profile.personal_identity_consent_at IS NULL
    ) THEN NULL ELSE ${Signals_Table.reporter} END
`;

/**
 * Separate from Hall-of-Fame opt-in: the signal's own account attribution
 * was consented to individually on add_signal. This byline is non-identifying.
 */
export const consentedSignalReporterPersona = sql<{
    displayName: string;
    identityType: 'meatbag' | 'iron-bro';
    publicId: string;
    hasPublicProfile: boolean;
} | null>`(
    SELECT jsonb_build_object(
        'displayName', profile.display_name,
        'identityType', profile.identity_type,
        'publicId', profile.public_id,
        'hasPublicProfile', profile.show_on_leaderboard
    )
    FROM reporter_profiles profile
    WHERE profile.user_id = ${Signals_Table.reporterUserId}
)`;
