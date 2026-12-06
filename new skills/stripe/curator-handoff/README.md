# Stripe — reviewed DB Curator handoff

Analyzed original source: stripe/ai@6a71a48307fbae89b1b8dc414c2e040a9e633606. Initial 23 candidates: 18 NEW, 5 canonical ENRICH. All six source publications have version-pinned original SKILL.md URLs and Stripe publisher attribution.

Stripe source folder tracked JSON operations: 18 signals/insert, 6 publications/insert, 27 signal_publications/insert and 23 signal_set_members/insert (74 total). Every membership targets the **existing** company-stripe set and the **canonical** slug. The additional source community set stripe-integration-engineering is a draft only, so it has no signal_set insert/membership JSON.

The five removed duplicate candidates enrich earlier Addy Osmani, Anthropic, Supabase, Cloudflare and Google canonical TS files. For those that already had tracked staged signals, the staged insert was refreshed. Original Addy/Anthropic canonicals lacked staged inserts; these were staged in their original folders with the missing original source-publication records and links. Consult the source-specific INTEGRATION-REVIEW.json decisions before collecting operations for any local batch.

No live PostgreSQL catalog check, queue copy, preview or apply occurred. The staging folder here is not tools/db-curator/pending; the owner-authorized local agent must review duplicates against DB and select/preview an atomic batch before any separately approved apply.
