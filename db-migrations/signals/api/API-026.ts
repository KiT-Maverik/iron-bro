import type { PublishedSignalSeed } from '../../types.js';
import { SignalCategoryCode } from '../../../shared/db/src/constants/signal.constraints.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Typed editorial review of signals/api/API-026.md; no database-generated identities. */
const signal = {
    slug: 'quantity-unit-mismatch-across-api-and-business-logic',
    name: 'Quantity Unit Mismatch Across API and Business Logic',
    summary:
        'A numeric quantity travels between clients and services without a reliable unit contract and is interpreted at incompatible scales.',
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
        'A field representing distance, capacity, bytes, energy or another measured quantity is treated as kilometers in one component and meters in another, or as major units in one path and subunits in another. The type and validation do not enforce the intended unit.',
    consequences:
        '- Calculations, quotas, prices or physical controls are incorrect by a fixed conversion factor.\n- Users cannot independently verify a result because the units differ across request, storage and response.',
    detection:
        "- Trace the field through DTOs, serialization, business formulas and persistence and identify the unit expected at each boundary.\n- Test a nontrivial value with a documented conversion and compare the observed result to the domain's intended unit; check nested requests, SDK defaults and migration code.\n- Do not report from a naming convention alone if the protocol documents and consistently enforces a unit; also check that unitless ratios or counts are not incorrectly assigned physical units.",
    remediation:
        '- Make units explicit in public contracts and internal types or use unit-safe value objects, with validated conversions at boundaries.\n- Document and test round-trip behavior for each supported unit and avoid silent conversions to incompatible scales.',
    exceptions:
        '- A fixed implicit unit is acceptable when unambiguously documented and consistently enforced; dimensionless values do not need physical units.',
    supportingPublications: ['google-aip-141', 'zalando-restful-api-guidelines'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = ['company-google', 'company-zalando'] as const satisfies readonly SignalSetSlug[];
export default signal;
