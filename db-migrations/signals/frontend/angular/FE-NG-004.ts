import type { PublishedSignalSeed } from '../../../types.js';
import type { SignalSetSlug } from '../../../signal-sets/index.js';

/** Curated from signals/frontend/angular/FE-NG-004.md; page slugs are editorial citations pending integration. */
const signal = {
    "slug": "frontend-angular-angular-collection-tracking-breaks-logical-item-identity",
    "name": "Angular Collection Tracking Breaks Logical Item Identity",
    "summary": "The `@for` tracking expression does not represent stable logical item identity in a changing collection.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "frontend"
    ],
    "architectureStyles": [],
    "languages": [
        "javascript",
        "typescript"
    ],
    "frameworks": [
        "angular"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "An Angular `@for` list uses `$index`, mutable fields, or object reference identity even though entries can be reordered or replaced with fresh objects for the same record. The tracking key fails to express which data item a DOM view belongs to across updates.",
    "consequences": "On reorder or replacement, Angular may need extra DOM operations or associate view-local state with an unintended item. Focus, draft form values or component state can become difficult to preserve predictably.",
    "detection": "Check the `track` expression against actual operations (sort, prepend, filter, update immutable objects). Verify uniqueness and persistence across updates, and reproduce whether DOM reuse preserves the correct logical row. A `track $index` expression is not by itself a defect: the Angular docs allow it for truly static collections.",
    "remediation": "Track by an immutable, unique domain identifier such as `item.id` or a durable composite key. If an item has no durable identity, first decide how it should be identified in the domain; avoid synthetic per-render random IDs. For immutable replacement, confirm tracking is stable despite object reference changes. Test insertions, moves and edits.",
    "exceptions": "For collections that never change order or membership, `$index` can be appropriate. For data whose actual identity is an object instance rather than a logical record, reference tracking may be intentional, though performance should still be considered.",
    "supportingPublications": [
        "angular-guide-templates-control-flow"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = [];
export default signal;
