import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Source-backed publication candidate; integrator verifies citation and identity. */
const publication = {
    "slug": "github-unclebob-ub-mode-blob-3da62bf3fcfd2034de41f30d920d2739e566171f-skill-md",
    "type": "article",
    "title": "Robert C. Martin, ub-mode, SKILL.md — Dryer — Use similarity as a clue to shared duplicated decisions (rev. 3da62bf)",
    "url": "https://github.com/unclebob/ub-mode/blob/3da62bf3fcfd2034de41f30d920d2739e566171f/SKILL.md"
} satisfies PublicationSeed;
export default publication;
