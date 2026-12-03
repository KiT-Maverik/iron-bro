import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

const signal = {
    slug: 'event-mediator-performs-processor-business-logic',
    name: 'Event Mediator Performs Processor Business Logic',
    summary:
        'A central event mediator executes domain operations instead of limiting itself to coordinating the event-processing workflow.',
    source: 'ai',
    category: SignalCategoryCode.ARC,
    areas: ['backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem: `An event mediator that should select, sequence and dispatch work also accumulates validation rules, calculations, database updates or other substantive processor responsibilities. The workflow becomes centralized in the mediator and processors cease to be independently understandable units.`,
    consequences: `- Domain changes require mediator modifications and coupled releases.
- The mediator becomes a bottleneck and a difficult-to-test concentration of responsibilities.
- Processor reuse and independent evolution are impaired.`,
    detection: `Locate event handlers, workflow definitions, mediator services and processor implementations. Trace representative multi-step events and distinguish orchestration decisions (step selection, ordering, correlation, workflow state, retries/compensation) from domain decisions (eligibility rules, pricing, business calculations, business-state writes). Identify extension-specific branches or domain changes that repeatedly require editing the mediator and show which processor should own the behavior. Configuration-only orchestration, shared policy enforcement and one small, cohesive workflow do not establish a defect.`,
    remediation: `Move only demonstrated processor-owned business operations into cohesive processors with explicit contracts; retain sequencing, correlation, routing and durable workflow state in the mediator. Review event schemas, idempotency, retries, compensation and transactional boundaries before moving work across processes. Exercise success, timeout and replay scenarios to verify unchanged business behavior.`,
    exceptions: `A mediator may appropriately validate dispatch metadata, enforce routing policy, maintain process state or perform lightweight coordination. In small workflows, a combined coordinator can be simpler than distributing a trivial action.`,
    supportingPublications: ['software-architecture-patterns'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-architecture-patterns'] as const satisfies readonly SignalSetSlug[];
export default signal;
