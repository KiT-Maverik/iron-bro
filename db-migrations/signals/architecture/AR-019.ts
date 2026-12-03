import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'incomplete-migration-cleanup',
    name: 'Incomplete Migration Cleanup',
    summary: 'Migrations leave obsolete implementations, workflows, documents, or parallel execution paths.',
    source: 'ai',
    category: SignalCategoryCode.MNT,
    areas: ['repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A migration establishes a new implementation or workflow but unintentionally leaves old routes, feature-flag branches, configuration, jobs or documentation active or misleading after the agreed transition has finished. The defect is incomplete retirement of the former path, not deliberate coexistence during rollout.`,
    consequences: `- Maintainers and agents may update, test or operate an obsolete live path while the canonical behavior diverges.
- Dead configuration and outdated call sites complicate deployments, troubleshooting and future migrations.`,
    detection: `Chapter 28's Knight Capital account describes an obsolete executable trading path that survived after its intended retirement and could be invoked again. Confirm the old handler remains reachable in the supported migration/deployment matrix and trace which flag/message activates it. If an old flag is specifically **repurposed to activate retired behavior**, prefer the narrower **CC-058**; controlled compatibility routes may be legitimate until consumers have migrated.

- Identify the migration's agreed completion conditions, rollback window and supported client versions. Inspect whether temporary dual-write bridges, triggers, unused columns, old service pools, feature flags, jobs, scripts, docs and call sites still serve a genuine purpose after retirement.
- Trace runtime/configuration reachability of legacy routes, including fallback selection and deployed-client compatibility; unused text alone does not prove a live defect.
- Check whether deferred cleanup is explicitly owned with a sunset milestone. Report only obsolete paths that remain unintentionally active or misleading after the migration is declared complete.

**Lava Flow lifecycle distinction (Brown et al., Chapter 5):** A prototype or experimental design may be promoted into the maintained product without retiring superseded attempts, leaving unclear parallel paths. If the old path is genuinely unreachable, AR-012 is the more precise dead-code finding. Use this signal when a declared migration or promotion left a still-reachable, misleading, competing or partially wired implementation; avoid creating two findings for the same cleanup task.

**Database compatibility shims:** Old views, columns and procedure wrappers may be needed until supported clients have migrated. Check client-version compatibility and agreed retirement gates; only then flag unnecessary old synchronization triggers and reachable obsolete routines.

**Deprecation-completion check (Software Engineering at Google, Chapter 15):** confirm the declared retirement milestone and whether any old entry points, dependent binaries, data paths or documentation remain _reachable after_ it. Search both static references and actual dynamic integrations where appropriate; a local grep is not sufficient proof that external consumers have departed. Do not flag an explicitly supported transition state merely because old and new versions coexist. New references introduced _during_ an active deprecation are the distinct SEG-007 signal; once migration is declared complete, assess obsolete reachable paths here.`,
    remediation: `- Finish the migration by removing old execution branches, references, configuration and call sites whose consumers and compatibility obligations have been verified.
- For gradual rollouts, document temporary dual-path ownership, metrics, rollback constraints and a removal trigger; do not delete the fallback prematurely.
- Run regression checks of canonical behavior, cross-version boundaries, feature-flag outcomes and deployment paths after cleanup.`,
    exceptions: `- Parallel paths are often required during controlled rollouts, rollback windows or compatibility periods with supported older clients.
- Treat planned temporary dual implementations as valid when ownership, validation and explicit removal criteria exist.`,
    supportingPublications: [
        'software-engineering-at-google',
        'refactoring-databases',
        'release-it-1e',
        'clean-code-2e',
        'agent05-www-blog-ai-code-cleanup-t2gozy',
        'antipatterns-1998',
    ],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'software-engineering-at-google',
    'refactoring-databases',
    'release-it-1e',
    'clean-code-2e',
    'antipatterns-1998',
] as const satisfies readonly SignalSetSlug[];
export default signal;
