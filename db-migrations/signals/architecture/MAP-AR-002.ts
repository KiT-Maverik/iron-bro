import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'reporting-bypasses-service-data-ownership',
    name: 'Reporting Bypasses Service Data Ownership',
    summary:
        'A reporting or analytics component reads private operational tables owned by other services and becomes coupled to their implementation schemas.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['data-pipelines', 'database'],
    architectureStyles: ['microservices'],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A reporting service, ETL job or analytics query connects directly to other services' private operational databases and joins or extracts their internal tables without an intentionally published data contract. Changes to a service's private schema now require coordinated changes to the report pipeline, defeating the claimed data ownership boundary.`,
    consequences: `- Schema refactoring in one service breaks reports or imposes cross-team release coordination.
- Reporting credentials and queries expand access to operational data and can interfere with its workload.
- Ownership, retention and semantic definitions drift between operational and reporting systems.`,
    detection: `- Inspect reporting/ETL connections, SQL queries, warehouse ingestion jobs, credentials, ORM clients and schema grants. Map each accessed table to its owning service and determine whether the integration uses a documented, versioned data contract or internal storage details.
- Look for cross-service joins on operational tables, report breakages after private-schema changes and migrations coordinated with report consumers. Establish whether direct reads are a deliberate published interface rather than accidental reach-in.
- Distinguish independent reporting databases, explicitly exported views, and CDC streams or shared datasets with **governed consumer-facing contracts** from brittle reach-in access. Raw change streams that expose private table layouts can reproduce the same schema coupling even though transport is asynchronous. Do not call all database reads across processes an antipattern.

**Canonical overlap selection:** RI-AR-001 is the broader cross-system database-ownership defect, covering operational reads **and writes**, with writes potentially bypassing domain validation. Prefer MAP-AR-002 when the observed coupling is specifically a reporting/ETL/analytics read path that treats a service's internal schema or raw CDC layout as its permanent reporting contract and requires an explicit publication/freshness/evolution boundary. If the only proof is one private-table read and both records propose the same owner-provided contract, report **one finding**, normally this more specific reporting signal. Prefer RI-AR-001 for direct cross-service operational writes or other non-reporting integrations. A governed reporting view, maintained export or owned shared schema is not a defect merely because it uses SQL.`,
    remediation: `Make data publication an explicit responsibility of the owning service or data platform: versioned events, a contract-governed CDC feed, supported export views, a data pump or a purpose-built read model can decouple reporting consumers from private tables. A CDC connector alone does not create a stable contract when it simply mirrors private tables. Define data semantics, access controls, freshness expectations, replay/backfill, reconciliation and schema evolution. Prefer a proportional solution rather than automatically requiring an event broker.`,
    exceptions: `A deliberately shared database architecture, jointly owned schema, sanctioned analytics replica or contract-governed read view can be appropriate when service independence is not a requirement or the coupling is accepted. Critical low-latency reporting may require a specialized consistently maintained read path; a naive event projection is not automatically sufficient.`,
    supportingPublications: ['microservices-antipatterns-pitfalls'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['microservices-antipatterns-pitfalls'] as const satisfies readonly SignalSetSlug[];
export default signal;
