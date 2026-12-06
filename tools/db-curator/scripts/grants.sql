-- Run with psql against a disposable/local Iron Bro PostgreSQL database, as an
-- administrator. NEVER against production. No curator DB schema migration is needed.
\set ON_ERROR_STOP on
DO $$
BEGIN
    IF current_database() ~* '(prod|staging|release)' THEN
        RAISE EXCEPTION 'DB Curator grants are forbidden on production/staging databases';
    END IF;
    IF inet_server_addr() IS NOT NULL
       AND inet_server_addr() NOT IN ('127.0.0.1'::inet, '::1'::inet) THEN
        RAISE EXCEPTION 'DB Curator grants require a loopback PostgreSQL server';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'iron_bro_curator') THEN
        CREATE ROLE iron_bro_curator LOGIN;
    END IF;
END;
$$;

SELECT format('GRANT CONNECT ON DATABASE %I TO iron_bro_curator', current_database()) \gexec
GRANT USAGE ON SCHEMA public TO iron_bro_curator;
GRANT USAGE ON TYPE signal_primary_category, signal_area, publication_type TO iron_bro_curator;

GRANT SELECT ON
    signals, signal_sets, publications, books, signal_set_members,
    signal_publications
TO iron_bro_curator;

GRANT INSERT (
    slug, name, summary, source, category, areas, architecture_styles,
    languages, frameworks, runtimes, ecosystems, tools, agent_environments,
    description, problem, consequences, detection, recommendations, exceptions, reporter
) ON signals TO iron_bro_curator;
GRANT UPDATE (
    name, summary, source, areas, architecture_styles,
    languages, frameworks, runtimes, ecosystems, tools, agent_environments,
    description, problem, consequences, detection, recommendations, exceptions, reporter, updated_at
) ON signals TO iron_bro_curator;

GRANT INSERT (slug, name, description, type) ON signal_sets TO iron_bro_curator;
GRANT UPDATE (name, description, type) ON signal_sets TO iron_bro_curator;

GRANT INSERT (slug, type, title, url, year, publisher, authors)
    ON publications TO iron_bro_curator;
GRANT UPDATE (type, title, url, year, publisher, authors)
    ON publications TO iron_bro_curator;

GRANT INSERT (
    slug, title, subtitle, description, authors, author_description,
    cover_url, url, isbn, publication_year, signal_set_id
) ON books TO iron_bro_curator;
GRANT UPDATE (
    title, subtitle, description, authors, author_description,
    cover_url, url, isbn, publication_year, signal_set_id, updated_at
) ON books TO iron_bro_curator;

GRANT INSERT (set_id, signal_id) ON signal_set_members TO iron_bro_curator;
GRANT INSERT (signal_id, publication_id) ON signal_publications TO iron_bro_curator;
-- Only junction links can be removed; primary catalog entities stay non-deletable.
GRANT DELETE ON signal_set_members, signal_publications TO iron_bro_curator;

-- The trigger allocator is SECURITY INVOKER in the default schema. Harden it for
-- local curator use so the curator role NEVER receives direct counter DML privileges.
-- The function owner must be a trusted administrator and public must not be
-- writable by the curator role (verified at MCP startup).
ALTER FUNCTION public.signals_allocate_index() SECURITY DEFINER;
ALTER FUNCTION public.signals_allocate_index() SET search_path = pg_catalog, public, pg_temp;
REVOKE ALL ON FUNCTION public.signals_allocate_index() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.signals_allocate_index() TO iron_bro_curator;

-- DELETE is limited to the two junction tables. No entity DELETE, TRUNCATE,\n-- direct counter DML, table ownership, or schema CREATE grants.
-- Assign a password interactively afterwards: psql ... then \\password iron_bro_curator
