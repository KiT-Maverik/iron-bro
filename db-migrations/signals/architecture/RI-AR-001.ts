import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'cross-system-integration-coupled-to-another-service-s-mutable-database',
    name: "Cross-System Integration Coupled to Another Service's Mutable Database",
    summary:
        "A system directly reads or changes another service's owned schema, creating release coupling or bypassing domain invariants.",
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend', 'database'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `One independent application or bounded context bypasses the owning system's supported integration contract by treating its private tables as a shared interface. Direct reads couple consumers to undocumented schema and meaning; direct writes can bypass business validation, caches or invariants enforced by the owner.`,
    consequences: `- A routine schema/semantic change can break several independently released systems and make the owning database hard to evolve.
- Unauthorized writes or races can create states the owning application never expects, with difficult debugging and rollback.`,
    detection: `- Trace database connection strings, SQL/ORM table references and database privileges across independently owned services. Identify ownership, published read models/replicas, migration coordination and required cross-team release cadence.
- Verify concrete coupling: consumers read private schema assumptions, writes bypass owner invariants, or a schema migration must update multiple services simultaneously. Distinguish intended shared-database monoliths, stable governed data products and explicit ETL/export contracts.
- Do not flag a query solely because it targets a database outside its own package; classify architecture boundaries and actual contract ownership first.`,
    remediation: `- Use a stable owner-provided API, events, governed data export/read model or bounded ETL for cross-system integration; define versioning and freshness needs explicitly.
- Migrate direct writes to owner-controlled operations and decouple reporting with appropriate read replicas, permissions and data contracts. Consider performance and consistency trade-offs rather than prescribing synchronous REST everywhere.`,
    exceptions: `- An explicitly governed shared database, reporting replica or analytics platform can be an intentional integration contract with maintained schema stability and appropriate read/write ownership.`,
    supportingPublications: ['release-it-1e'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['release-it-1e'] as const satisfies readonly SignalSetSlug[];
export default signal;
