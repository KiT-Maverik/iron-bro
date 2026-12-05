import { readFileSync } from 'node:fs';
import { Pool } from 'pg';
import { z } from 'zod';

import { signalConstraints, technologyFacetKeys } from '../src/constants/signal.constraints.js';
import type { TechnologyFacetKey } from '../src/constants/signal.constraints.js';
import { PublicModelName_Schema } from '../src/schemas/modelProvenance.schema.js';
import { containsLikelyPrivateContent } from '../src/schemas/disclosureSafety.js';

/**
 * PRIVATE operator-only weekly review. No autonomous normalization; outputs
 * aggregates and possible aliases for a human to inspect. No user/reporter IDs.
 * Existing raw report claims remain immutable after an approval.
 */
const facets = [...technologyFacetKeys, 'model'] as const;
type Facet = (typeof facets)[number];
const facetColumn: Record<TechnologyFacetKey, string> = {
    languages: 'languages',
    frameworks: 'frameworks',
    runtimes: 'runtimes',
    ecosystems: 'ecosystems',
    tools: 'tools',
    agentEnvironments: 'agent_environments',
};

const Approval_Schema = z
    .object({
        facet: z.enum(facets),
        rawValue: z.string().trim().min(1).max(128),
        canonicalValue: z.string().trim().min(1).max(128),
        rationale: z.string().trim().min(10).max(500),
    })
    .strict();
const File_Schema = z
    .object({
        approvals: z.array(Approval_Schema).min(1).max(50),
    })
    .strict();

function isPublicValue(facet: Facet, value: string): boolean {
    if (facet === 'model') return PublicModelName_Schema.safeParse(value).success;
    return (
        value.trim() === value &&
        value.length > 0 &&
        value.length <= 128 &&
        !containsLikelyPrivateContent(value, 'technology') &&
        !/(?:^|[\s._/-])(?:private|internal|confidential|corp|secret|client|tenant|workspace)(?=$|[\s._/-])/i.test(
            value,
        ) &&
        !/^(?:withheld|unknown)$/i.test(value)
    );
}

function compareKey(value: string): string {
    return value
        .normalize('NFKC')
        .trim()
        .toLocaleLowerCase('en-US')
        .replace(/[\s_.-]+/g, '');
}

async function approve(pool: Pool, file: string) {
    const payload = File_Schema.parse(JSON.parse(readFileSync(file, 'utf8')));
    const seen = new Set<string>();
    for (const row of payload.approvals) {
        if (!isPublicValue(row.facet, row.rawValue) || !isPublicValue(row.facet, row.canonicalValue)) {
            throw new Error('Approval includes a non-public or invalid technology/model name');
        }
        if (row.rawValue === row.canonicalValue) throw new Error('Identity mappings are unnecessary');
        const key = JSON.stringify([row.facet, row.rawValue]);
        if (seen.has(key)) throw new Error('Repeated raw alias in approval file');
        seen.add(key);
    }
    const client = await pool.connect();
    try {
        await client.query('BEGIN ISOLATION LEVEL SERIALIZABLE');
        for (const row of payload.approvals) {
            const prior = await client.query<{ canonical_value: string }>(
                'SELECT canonical_value FROM technology_aliases WHERE facet=$1 AND raw_value=$2 FOR UPDATE',
                [row.facet, row.rawValue],
            );
            if (prior.rows.length > 0) {
                if (prior.rows[0]?.canonical_value !== row.canonicalValue) {
                    throw new Error(
                        'Alias already approved with a different canonical value; stop for manual reconciliation',
                    );
                }
                continue; // exact approved retry; no silent rewrite
            }
            await client.query(
                'INSERT INTO technology_aliases(facet,raw_value,canonical_value,rationale) VALUES($1,$2,$3,$4)',
                [row.facet, row.rawValue, row.canonicalValue, row.rationale],
            );
        }
        await client.query('COMMIT');
        process.stdout.write('Approved aliases recorded. Raw historical reports were not modified.\n');
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
}

async function inspect(pool: Pool) {
    const approved = await pool.query<{ facet: Facet; raw_value: string; canonical_value: string }>(
        'SELECT facet,raw_value,canonical_value FROM technology_aliases',
    );
    const mappings = new Map(
        approved.rows.map((row) => [JSON.stringify([row.facet, row.raw_value]), row.canonical_value]),
    );
    const sections: Record<string, unknown> = {};
    for (const facet of facets) {
        let observed: { value: string; occurrences: number }[];
        if (facet === 'model') {
            const results = await pool.query<{ value: string; occurrences: number }>(String.raw`
                SELECT value, count(*)::int AS occurrences FROM (
                    SELECT model_provenance->v.role->>'name' AS value
                    FROM review_checks CROSS JOIN (VALUES
                        ('reviewingModel'),('generatingModel'),('fixingModel')
                    ) AS v(role)
                    WHERE model_provenance ? v.role
                ) raw WHERE value IS NOT NULL GROUP BY value ORDER BY occurrences DESC, value
            `);
            observed = results.rows;
        } else {
            // Column identifiers are hardcoded; only facet JSON keys are parameterized.
            const results = await pool.query<{ value: string; occurrences: number }>(
                String.raw`
                SELECT value, count(*)::int AS occurrences FROM (
                    SELECT unnest(${facetColumn[facet]}) AS value FROM signals
                    UNION ALL
                    SELECT jsonb_array_elements_text(project_context -> $1) AS value
                    FROM signal_deliveries
                    WHERE jsonb_typeof(project_context -> $1) = 'array'
                ) raw GROUP BY value ORDER BY occurrences DESC, value
            `,
                [facet],
            );
            observed = results.rows;
        }
        const curated = facet === 'model' ? [] : [...signalConstraints[facet].items.suggestedValues];
        const publiclySafe = observed.filter((row) => isPublicValue(facet, row.value));
        const candidateNames = [...new Set([...curated, ...publiclySafe.map((item) => item.value)])];
        sections[facet] = publiclySafe.map((row) => {
            const alias = mappings.get(JSON.stringify([facet, row.value]));
            const candidates = alias
                ? []
                : candidateNames
                      .filter((candidate) => candidate !== row.value && compareKey(candidate) === compareKey(row.value))
                      .slice(0, 5);
            return {
                value: row.value,
                occurrences: row.occurrences,
                approvedCanonical: alias ?? null,
                suggestedCandidatesForHumanReview: candidates,
                inCuratedSuggestions: curated.includes(row.value as never),
            };
        });
    }
    // Local, private operator report: never expose as a public endpoint or bulk export.
    process.stdout.write(JSON.stringify({ generatedAt: new Date().toISOString(), facets: sections }, null, 2) + '\n');
}

async function main() {
    if (!process.env.DATABASE_URL) throw new Error('DATABASE_URL is required');
    const args = process.argv.slice(2);
    if (args.length > 1 || (args.length === 1 && !args[0]?.startsWith('--approve='))) {
        throw new Error('Usage: tsx inspectTechnologyTaxonomy.cli.ts [--approve=/path/to/human-reviewed.json]');
    }
    const pool = new Pool({ connectionString: process.env.DATABASE_URL });
    try {
        if (args.length === 1) await approve(pool, args[0]!.slice('--approve='.length));
        else await inspect(pool);
    } finally {
        await pool.end();
    }
}
main().catch((error: unknown) => {
    process.stderr.write((error instanceof Error ? error.message : 'Taxonomy operation failed') + '\n');
    process.exitCode = 1;
});
