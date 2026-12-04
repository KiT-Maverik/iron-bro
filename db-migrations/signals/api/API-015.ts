import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Edited and classified from signals/api/API-015.md; frozen source remains intact. */
const signal = {
    slug: 'validation-only-request-mutates-production-state',
    name: 'Validation-Only Request Mutates Production State',
    summary:
        'A documented dry-run or validate-only operation executes durable business mutations or external side effects.',
    source: 'ai',
    category: SignalCategoryCode.CRS,
    areas: ['api', 'backend'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        'An API supports `validate_only`, preview or dry-run but invokes the normal mutation path without isolating state changes. Running validation creates or updates resources, sends messages, charges costs or triggers irreversible effects despite a no-commit contract.',
    consequences:
        '- Clients evaluating planned changes unintentionally modify real systems.\n- Repeated validation requests produce observable duplicate or irreversible effects.',
    detection:
        '- Find the validate-only/preview flag or equivalent endpoint and trace all database writes, event publications and external effects after branching.\n- Run a controlled validation request against a known resource and compare durable state and outbound side effects before and after; assert that the same authorization and validation rules as a live request are applied.\n- Distinguish permitted temporary validation artifacts/operation metadata from the prohibited intended business mutation. An API without a dry-run contract is out of scope.',
    remediation:
        '- Separate planning/validation from applying changes; enforce a no-commit boundary for business state and stub/avoid external side effects in preview mode.\n- Share permission and validation logic with the live path so preview accurately predicts whether execution would succeed.',
    exceptions:
        '- A documented preview may create temporary operation tracking, expend bounded validation resources or persist an explicit plan when these are not the business mutation being previewed.',
    supportingPublications: ['google-aip-163'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
