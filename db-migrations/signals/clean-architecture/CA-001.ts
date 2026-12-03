import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'consumers-coupled-to-unused-provider-capabilities',
    name: 'Consumers Coupled to Unused Provider Capabilities',
    summary:
        'A consumer is bound to provider operations or transitive capabilities it does not need, causing avoidable changes, rebuilds, deployments or failure exposure.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['api', 'repository'],
    architectureStyles: ['agnostic'],
    languages: ['agnostic'],
    frameworks: ['agnostic'],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `A component depends on a provider's **broader contract or dependency closure** even though it uses only a narrow capability. Consequently, unrelated provider operations, declarations, or transitive services become part of the consumer's effective change or failure surface without a demonstrated requirement. This is an **unnecessary dependency** problem, not a general objection to large classes or an instruction to create one interface per method.

For example, a client calling only \`OPS.op1()\` imports a declaration that also binds it to independently evolving \`op2()\` and \`op3()\`. In another form, a framework providing a narrow service forces the application to ship or redeploy a database integration whose extra capabilities the application never uses.`,
    consequences: `- Changes to irrelevant provider operations can require affected consumers to be rebuilt, retested, redeployed or coordinated, **where the language, build graph and deployment model actually propagate that dependency**.
- Unexpected behavior or failures in unused transitive capabilities can affect an otherwise unrelated component.
- Narrow features acquire mocking, dependency-lifecycle and integration obligations that do not match the capabilities they consume.`,
    detection: `1. Choose a real consumer and list the provider operations, fields, services and transitive integrations it **actually requires**. Identify the imported or linked contract/module and its remaining public surface.
2. Trace source-level references and the relevant build, package and deployment dependency graph. For a proposed unrelated provider change (e.g., \`op2\` changing while this consumer calls only \`op1\`), determine whether the client is **actually** forced to rebuild, change, redeploy or absorb runtime failure exposure. Use recent changes, dependency analysis, build outputs or a reproducible test where possible.
3. Establish whether a smaller consumer-facing interface or module boundary would remove the avoidable edge **without** duplicating business contracts or moving a genuinely shared invariant into multiple owners. Examine frameworks' required transitive services as well as directly imported types.
4. **Confirm an actionable cost or supported risk**. A broad API declaration is a clue, not enough on its own. In dynamically typed languages there may be no compile-time declarations causing the precise Java recompilation effect from the book; runtime coupling, deployment, and package boundaries must be checked separately.

Distinguish this signal from **CC-031** (a replaceable third-party API is leaked through the application's own public interfaces), **DE-011** (disproportionate transitive dependency _footprint_ for a narrow feature), **AR-017** (uncontrolled expansion of exports), and **AR-018** (imports violating a private/public package boundary). For one underlying dependency edge, report the most diagnostic finding only.

**Component reuse check (Chapter 13):** trace consumers of a published component to the particular classes they actually import. If consumers consistently need one class but are forced by the component's release/dependency boundary to coordinate changes to otherwise unrelated classes, test whether the component combines unrelated reuse sets. Do not equate the presence of unused code in a tree-shaken bundle with proven rebuild or release cost.`,
    remediation: `Expose a cohesive, consumer-appropriate capability interface or module entrypoint containing the operations the client really depends on, then make the concrete provider implement or adapt that contract. Keep the narrow contract in the appropriate stable owner and preserve necessary domain invariants. Where the baggage is transitive, consider isolating the integration behind an adapter, replacing an unnecessarily coupled framework capability, or configuring out unused services **only if the change genuinely reduces the runtime or deployment dependency**.

Before introducing interfaces or moving packages, verify the supported provider variants, build/deployment graph, public compatibility requirements, and representative integration tests. Prefer one small cohesive interface over a proliferation of method-per-interface wrappers with no measurable benefit.

**Component boundary remedy:** keep classes that form one inseparable reusable abstraction together (the chapter's container-and-iterators example), but move independently reused classes into a coherent different component when this reduces unnecessary consumer dependencies. Avoid breaking tightly coupled invariants or manufacturing one package per class.`,
    exceptions: `A broad provider can be appropriate when it is stable, the consumer genuinely needs its full cohesive contract, or the project deliberately compiles and deploys the modules as one unit. Build tools may recompile a unit without imposing material engineering or deployment cost. Dynamic languages, structural typing, tree-shaking, optional dependencies and package isolation may already prevent unwanted propagation. A framework's database dependency may be a necessary part of its supported service contract even if the application never calls that database directly. Do not infer a problem merely because a type contains methods the current consumer does not invoke.`,
    supportingPublications: ['clean-architecture'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['clean-architecture'] as const satisfies readonly SignalSetSlug[];
export default signal;
