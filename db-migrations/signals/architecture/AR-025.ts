import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'runtime-components-updated-without-compatibility-contract',
    name: 'Runtime Components Updated Without Compatibility Contract',
    summary:
        'Coupled runtime components or persisted data are deployed and activated independently despite incompatible versions being able to coexist.',
    source: 'ai',
    category: SignalCategoryCode.RLB,
    areas: ['frontend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A live application has components with an implicit version contract—such as its page JavaScript, Service Worker, precached assets, IndexedDB schema and shared storage—but the update path activates or removes versions independently. A new Service Worker may use \`skipWaiting()\` / \`clients.claim()\` to control still-open old pages, while a cache cleanup deletes files or storage those pages still expect. Two tabs may concurrently read and write an evolving schema without an agreed compatibility strategy. Even without a Service Worker, an old open page may try to lazy-load an asset that a new deployment has removed from the origin or CDN. This is an _architectural mismatch between deployment/activation order and dependency contracts_, not a blanket claim that \`skipWaiting()\` is wrong.`,
    consequences: `Mixed-version execution can make resource lookup fail, break message protocols or offline behavior, discard user data in incompatible migrations, and cause inconsistent results across tabs. A deployment that works on a fresh load can fail for an existing session, especially after skipping multiple intermediate versions. Problems may be intermittent because the exact worker/client race depends on activation timing.`,
    detection: `Map runtime participants, the persisted data formats and each version's expected contracts. Inspect registration and activation paths, \`skipWaiting()\`, \`clients.claim()\`, cache creation/deletion, cache-key and resource manifest versioning, lazy-loaded assets, storage migrations and cross-tab communications. Check how long previously deployed asset URLs remain available to still-open clients, including applications with no Service Worker. Determine which old clients may remain open while a new component activates and which resources both versions must access. Review deployment rollback and nonconsecutive-version upgrade behavior. Where practical, test an old open tab, deploy a new worker and asset/schema revision, trigger update, then continue old-tab actions offline and online. A valid report must identify (1) the two component/data versions and the precise incompatible assumption, (2) the code path and deployment/update sequence that lets them interact, and (3) the affected operation or resource; cite the relevant worker, client, cache or migration code locations. Check whether versioned URLs, compatibility adapters, controlled reloads or deferred activation already prevent the mismatch. Do not report merely because versioned caches or an immediate worker activation call exist.`,
    remediation: `Specify supported version overlap and upgrade/rollback policy. Prefer activation at a controlled session boundary when new and old clients cannot safely coexist. If immediate activation is necessary, keep Service Worker protocols and data formats backward-compatible across active clients, use versioned immutable asset caches/manifests, and defer deletion of resources still in use. Design storage migrations to tolerate the documented range of installed versions, including skipped upgrades, and coordinate cross-tab changes or trigger an intentional safe reload. A reload alone does not roll back an already-applied incompatible shared-storage migration; separately verify data compatibility and recovery. Test old-tab/new-worker combinations, interrupted updates and rollback.`,
    exceptions: `A fully stateless application whose old and new Service Worker APIs and cached assets are compatible may safely call \`skipWaiting()\` and \`clients.claim()\`. Development hot reload intentionally prioritizes speed over stable sessions. Some apps deliberately prompt for a reload or enforce a short maintenance window, which is a valid explicit compatibility policy. Do not require complex version negotiation if a simpler atomic boundary already ensures correctness.`,
    supportingPublications: ['agent05-web-articles-service-worker-lifecycle-qh0g9b', 'agent05-web-pwa-update-wy61a1'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
