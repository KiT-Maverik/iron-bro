import type { PublicationSeed } from '../../../../shared/db/src/schemas/publication.schema.js';

/** Provisional reviewed bibliography entry; integrate into canonical registry only once. */
const publication = {
    slug: "huggingface-smolagents-secure-code-execution",
    type: 'article',
    title: "Secure code execution",
    url: "https://huggingface.co/docs/smolagents/main/tutorials/secure_code_execution",
    publisher: "Hugging Face",
} satisfies PublicationSeed;
export default publication;
