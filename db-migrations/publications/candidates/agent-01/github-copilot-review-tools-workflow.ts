import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Editorial publication candidate; integrate once after source verification. */
const publication = {
    "slug": "github-copilot-review-tools-workflow",
    "type": "article",
    "title": "Better tools made Copilot code review worse. Here's how we actually improved it.",
    "url": "https://github.blog/ai-and-ml/github-copilot/better-tools-made-copilot-code-review-worse-heres-how-we-actually-improved-it/",
    "publisher": "GitHub",
    "authors": [
        "Napalys Klicius"
    ]
} satisfies PublicationSeed;
export default publication;
