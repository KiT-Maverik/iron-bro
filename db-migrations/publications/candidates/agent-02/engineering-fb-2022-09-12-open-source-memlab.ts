import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Agent 2 source citation; check exact page title and publication metadata at integration. */
const publication = {
    "slug": "engineering-fb-2022-09-12-open-source-memlab",
    "type": "article",
    "title": "Meta Engineering — MemLab: An open source framework for finding JavaScript memory leaks",
    "url": "https://engineering.fb.com/2022/09/12/open-source/memlab/"
} satisfies PublicationSeed;
export default publication;
