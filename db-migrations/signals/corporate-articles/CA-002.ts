import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed source: signals/corporate-articles/CA-002.md; see adjacent provenance notes where present. */
const signal = {
    slug: 'corporate-overbroad-git-ignore-rules',
    name: 'Overbroad Git Ignore Rules',
    summary:
        'Ignore patterns hide source or configuration required in a fresh checkout, while local development succeeds with untracked files.',
    source: 'ai',
    category: 'CRS',
    areas: ['tooling', 'ci-cd'],
    problem:
        'An ignore glob intended for generated files also matches manually maintained runtime or build configuration. Renaming or moving files can silently remove tracked paths without adding replacements.',
    consequences:
        '- Fresh CI clones cannot compile or deploy although developer machines still can.\n- Required configuration disappears from Git history and the failure may surface only at release time.',
    detection:
        '- Inspect new and existing `.gitignore` patterns with `git check-ignore -v` for configuration and build inputs referenced by scripts.\n- Compare referenced files to `git ls-files` and check untracked required files with `git check-ignore -v --no-index <path>`. A `.gitignore` rule does **not** untrack a file already committed: establish that a required file is absent from the index or will be lost during a move/rename before reporting this signal.\n- Trace the missing path from an actual build/runtime reference (import, configuration loader, asset manifest or workflow step) and distinguish generated-on-install files from source that must be versioned.\n- Recreate the build from a fresh checkout and compare it with an existing working directory.',
    remediation:
        '- Narrow ignore patterns to generated output directories or explicitly unignore required source files.\n- Commit missing configuration and add a clean-checkout validation for critical build inputs.',
    exceptions:
        '- Secrets and machine-local files must remain excluded; provide safe templates or generated substitutes instead.',
    supportingPublications: ['source-andrewconnell-com-articles-ai-coding-agent-mistakes-lessons-learned'],
    reporter: null,
} satisfies PublishedSignalSeed;

export const signalSetSlugs = [] as const satisfies readonly SignalSetSlug[];
export default signal;
