import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'localized-change-forces-replacement-of-unrelated-deployment-units',
    name: 'Localized Change Forces Replacement of Unrelated Deployment Units',
    summary:
        'A small change to one independently deployable unit forces rebuilding or replacing unrelated units because of avoidable global linkage or artifact coupling.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['repository', 'infrastructure'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A system has distinct components or hardware/software units that could be updated independently, but changing one unit causes widespread artifact changes, relinking or unnecessary replacement of unrelated units. In _The Clean Coder_, Martin describes a 32-chip embedded system where adding code shifted later absolute addresses throughout a single linked image, so a small change could require physically replacing all 32 chips; independently compiled units and indirection tables allowed individual updates (Chapter 10, pp. 136–137). The signal concerns **demonstrated disproportionate deployment coupling**, not a rule that every system needs separately deployed services.`,
    consequences: `- Local changes trigger costly, risky, or disruptive updates to otherwise unaffected components.
- Release coordination expands the blast radius of minor fixes and increases rollback/field-service complexity.
- Frequent whole-image replacements can exceed operational constraints for distributed devices, staged upgrades, or independently versioned consumers.`,
    detection: `First establish that specific components, firmware segments, packages or deployed units **are intended to be independently replaceable** and that full replacement has a material operational or safety cost. Compare outputs for a representative localized change. Trace whether unrelated deployable artifacts actually changed, or must be replaced, because of absolute-address shifts, global relinking, shared version locks, non-stable interface identifiers or coupled packaging. Identify the responsible build/link/deployment edge; changing file hashes alone is not evidence that an independent deployment contract has been violated.

In the book's 32-chip case (Chapter 10, pp. 136–137), one globally linked image shifted addresses across chip boundaries, requiring field replacement of otherwise unchanged chips. Verify the modern equivalent rather than assuming that microservices or independently built packages are required. Check whether a whole-image signature, atomic upgrade policy, shared ABI migration or hardware constraint makes coordinated replacement deliberate. Distinguish CI-004 (needless CI work without a deployment consequence) and other change-coupling signals; report the material release root cause only once.
For independently deployed services, inspect shared source projects, custom libraries and common inheritance/utility modules. Determine whether a change to one shared module forces consumers to rebuild, retest or deploy together, and whether consumer-controlled library versions allow a genuinely independent rollout. Count only consequential coupling, not library use or static duplication alone.`,
    remediation: `Restore a proportionate replacement boundary: separate linking/packaging when supported, stabilize interfaces and ABI identifiers, introduce indirection or version negotiation only where needed, or make independently versioned components compatible across an upgrade window. Prove that a representative localized fix can update the intended unit without rebuilding or replacing unaffected field units. Test mixed-version operation, partial-upgrade failure, rollback, integrity checks, startup resolution and resource overhead. Do not recreate the book's 1978 pointer-table mechanism unless it fits the actual platform.
When shared code legitimately crosses service boundaries, use intentionally scoped and independently versioned contracts/libraries so consumers can adopt changes on their own schedule. For stable tiny utilities, limited replication may be less coupled; for frequently co-changing domain behavior, reassess whether the purported independent service split provides value. Avoid replacing every shared library with a remote service, especially for local authentication checks.`,
    exceptions: `An intentionally atomic deployment, inexpensive monolithic release, safety-certified immutable image, cryptographically signed whole-system artifact, or genuinely indivisible unit can make global replacement appropriate. Multiple changed artifact hashes alone are not evidence of a problem without a real independent-deployment requirement and avoidable consequences.`,
    supportingPublications: ['secure-by-design', 'microservices-antipatterns-pitfalls', 'the-clean-coder'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [
    'secure-by-design',
    'microservices-antipatterns-pitfalls',
    'the-clean-coder',
] as const satisfies readonly SignalSetSlug[];
export default signal;
