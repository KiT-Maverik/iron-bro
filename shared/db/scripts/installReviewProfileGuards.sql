-- Required after fresh Drizzle db:push, and by the populated-upgrade script.
-- Enforces JSONB->columns invariants even when writes bypass the MCP/Zod layer.
CREATE OR REPLACE FUNCTION review_profiles_validate_facets()
RETURNS trigger LANGUAGE plpgsql AS $review_profile_guard$
DECLARE
    facet_name text;
    vals text[];
    max_items integer;
BEGIN
    IF coalesce(array_ndims(NEW.categories), 1) > 1
      OR cardinality(NEW.categories) > cardinality(enum_range(NULL::signal_primary_category))
      OR array_position(NEW.categories, NULL) IS NOT NULL
      OR (SELECT count(DISTINCT value) FROM unnest(NEW.categories) AS category(value)) <> cardinality(NEW.categories)
    THEN
        RAISE EXCEPTION 'Invalid Review Profile categories'
            USING ERRCODE = '23514', CONSTRAINT = 'review_profiles_categories_valid';
    END IF;
    IF coalesce(array_ndims(NEW.areas), 1) > 1
      OR cardinality(NEW.areas) > cardinality(enum_range(NULL::signal_area))
      OR array_position(NEW.areas, NULL) IS NOT NULL
      OR (SELECT count(DISTINCT value) FROM unnest(NEW.areas) AS area(value)) <> cardinality(NEW.areas)
    THEN
        RAISE EXCEPTION 'Invalid Review Profile areas'
            USING ERRCODE = '23514', CONSTRAINT = 'review_profiles_areas_valid';
    END IF;

    FOREACH facet_name IN ARRAY ARRAY[
        'architecture_styles', 'languages', 'frameworks', 'runtimes',
        'ecosystems', 'tools', 'agent_environments'
    ] LOOP
        vals := CASE facet_name
            WHEN 'architecture_styles' THEN NEW.architecture_styles
            WHEN 'languages' THEN NEW.languages
            WHEN 'frameworks' THEN NEW.frameworks
            WHEN 'runtimes' THEN NEW.runtimes
            WHEN 'ecosystems' THEN NEW.ecosystems
            WHEN 'tools' THEN NEW.tools
            WHEN 'agent_environments' THEN NEW.agent_environments
        END;
        max_items := CASE WHEN facet_name = 'architecture_styles' THEN 16 ELSE 32 END;
        IF coalesce(array_ndims(vals), 1) > 1
          OR cardinality(vals) > max_items
          OR array_position(vals, NULL) IS NOT NULL
          OR EXISTS (SELECT 1 FROM unnest(vals) AS facet(value)
                      WHERE length(btrim(value)) < 1 OR length(value) > 128)
          OR (SELECT count(DISTINCT value) FROM unnest(vals) AS facet(value)) <> cardinality(vals)
        THEN
            RAISE EXCEPTION 'Invalid Review Profile facet %', facet_name
                USING ERRCODE = '23514', CONSTRAINT = 'review_profiles_facets_valid';
        END IF;
    END LOOP;
    RETURN NEW;
END;
$review_profile_guard$;

DROP TRIGGER IF EXISTS review_profiles_validate_facets_before_write ON review_profiles;
CREATE TRIGGER review_profiles_validate_facets_before_write
    BEFORE INSERT OR UPDATE ON review_profiles
    FOR EACH ROW EXECUTE FUNCTION review_profiles_validate_facets();
