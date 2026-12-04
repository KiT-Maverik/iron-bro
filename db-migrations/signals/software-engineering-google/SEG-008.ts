import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/software-engineering-google/SEG-008.md (original ID SEG-008). */
const signal = {
    slug: 'critical-integration-test-suite-lacks-actionable-ownership',
    name: 'Critical Integration Test Suite Lacks Actionable Ownership',
    summary:
        'A consequential shared integration or end-to-end test has no discoverable maintenance responsibility when it fails or needs updating.',
    source: 'ai',
    category: SignalCategoryCode.TST,
    areas: ['tests', 'repository'],
    architectureStyles: [],
    languages: [],
    frameworks: [],
    runtimes: [],
    ecosystems: [],
    tools: [],
    agentEnvironments: [],
    problem:
        "A consequential multi-component, long-running or production-representative test suite is maintained as shared infrastructure without a reliable way to identify who can investigate failures, approve changes to fixtures or repair broken dependencies. When a test fails, its automation may report a result but provide no actionable ownership path. The problem is a _maintenance responsibility gap_ in repository-visible test infrastructure, not simply the absence of a person's name in one file.",
    consequences:
        '- Broken tests remain red or are bypassed because failures cannot be triaged efficiently, weakening release confidence.\n- Infrastructure changes and environment drift accumulate while contributors cannot tell who is authorized or equipped to repair the suite.\n- Test-specific domain requirements become undocumented tribal knowledge, increasing the risk of incorrect assertions or stale fixtures.',
    detection:
        "1. Identify an important larger suite that runs across service/process boundaries or protects a deployment, release or critical business integration.\n2. Trace its file/directory ownership, CODEOWNERS-like mappings, test metadata, runbook, service on-call/maintainer references and failure notification routing. An accountable team is sufficient; a per-test individual owner is not required.\n3. Follow a realistic failure or necessary update: can an engineer or agent find the correct maintainer, debugging artifacts and supported change procedure? Confirm a material gap through unrouteable notifications, repeated untriaged failures, outdated ownership or an unmaintained mandatory suite.\n4. Check whether the repository's broader ownership system already supplies an adequate default. Missing annotations alone do not establish a problem; missing ownership matters only when it prevents timely maintenance or validation.\n\n**Deduplication:** GH-008 concerns broad repository governance rules; TE-020 concerns isolation faults; CI-019 concerns a repeatedly accepted failing mandatory gate. This signal addresses responsibility for maintaining a _specific consequential test system_, including when the test currently passes. Report only the most directly evidenced mechanism.",
    remediation:
        "Assign a responsible team or maintained ownership path at the appropriate suite, package or test-service boundary. Connect failing runs to ownership and diagnostic artifacts; document how to run, debug and safely update the suite. Review ownership during project reorganizations and service deprecations, and ensure CI policies treat the suite's signal appropriately. Keep the mechanism lightweight and compatible with existing repository governance.",
    exceptions:
        'A small repository whose team collectively maintains all tests may already have sufficient responsibility without explicit annotations. Standard unit tests covered by a stable package owner do not need additional per-test metadata. Exploratory, intentionally temporary or experimental test suites can have proportionate ownership expectations. Do not demand strict single-person ownership or treat every intermittent failure as proof of an ownership gap.',
    supportingPublications: ['software-engineering-at-google'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['software-engineering-at-google'] as const satisfies readonly SignalSetSlug[];
export default signal;
