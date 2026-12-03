import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Unintegrated bibliography proposal; verify before acceptance. */
const publication = {
    "slug": "source-oreil-ly-software-engineering-at-google",
    "type": "article",
    "title": "Titus Winters, Tom Manshreck & Hyrum Wright (curators), Software Engineering at Google (1st ed., 2020), Ch. 23 — Continuous Testing: Presubmit versus post-submit; Release candidate testing; Ch. 24 — Continuous Delivery: Idioms of Continuous Delivery at Google",
    "url": "https://oreil.ly/software-engineering-at-google"
} satisfies PublicationSeed;
export default publication;
