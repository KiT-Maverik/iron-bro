import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Candidate from source bibliography; requires independent verification. */
const publication = {
    "slug": "source-abseil-io-resources-swe-book-html-ch23-html",
    "type": "article",
    "title": "Titus Winters, Tom Manshreck & Hyrum Wright (curators), Software Engineering at Google (1st ed., 2020), Ch. 23 — CI Concepts: Accessible and actionable feedback; CI Case Study: Google Takeout — Scenario #2: Indecipherable test logs",
    "url": "https://abseil.io/resources/swe-book/html/ch23.html"
} satisfies PublicationSeed;
export default publication;
