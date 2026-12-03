import type { PublishedSignalSeed } from '../../types.js';
import type { SignalSetSlug } from '../../signal-sets/index.js';

/** Reviewed from signals/code-complete/CCOMP-005.md; the reference ID is provenance, not a database key. */
const signal = {
    "slug": "code-complete-text-encoding-contract-changes-silently-between-boundaries",
    "name": "Text Encoding Contract Changes Silently Between Boundaries",
    "summary": "A system converts or interprets the same textual data under incompatible character-encoding assumptions across an input, processing, storage or output boundary.",
    "source": "ai",
    "category": "CRS",
    "areas": [
        "api",
        "backend"
    ],
    "architectureStyles": [
        "agnostic"
    ],
    "languages": [
        "agnostic"
    ],
    "frameworks": [
        "agnostic"
    ],
    "runtimes": [],
    "ecosystems": [],
    "tools": [],
    "agentEnvironments": [],
    "problem": "Source, persistence, parsing or transport code interprets text under **different or implicit encoding rules** at adjacent boundaries. A byte sequence may be decoded using one encoding and later encoded, sliced or serialized as if it used another. Conversions are performed independently at multiple layers without a defined canonical representation or explicit boundary contract. The risk arises from incompatible assumptions and demonstrated data flow, not merely from the use of multiple string types or encoding APIs.",
    "consequences": "- Names, document content and identifiers can become corrupted or irreversibly replaced during round-trips.\n- Byte-length truncation or offsets can split an encoded character sequence, corrupting data or violating protocol constraints.\n- Equality, lookup, signing or validation may operate on a different representation from the one transmitted or stored.\n- Faults can remain invisible under ASCII-only fixtures and emerge for ordinary multilingual or non-ASCII text.",
    "detection": "1. Trace representative text through input decoding, internal processing, storage, external APIs and output encoding. Identify actual encodings, explicit charset negotiation, Unicode string representations and conversion functions at each boundary.\n2. Look for platform-default decoding, hard-coded encodings, repeated loss-prone conversions, byte slicing without character-boundary checks and APIs whose documented encoding conflicts with their callers.\n3. Verify an actual reachable mismatch, loss of information or inconsistent supported contract. Test at least one realistic non-ASCII and multi-byte value, plus round-trip where relevant. Account for error handling for malformed bytes.\n4. Check whether a framework, database driver or protocol already ensures compatible decoding/encoding. Multiple encodings at clearly owned and validated boundaries are **not** inherently problematic.\n5. Distinguish from **API-027** (Unicode-equivalent resource identity), which concerns normalization and identity even when both sides correctly decode the same characters.",
    "remediation": "Define the encoding at each external boundary; decode once into a well-defined internal text representation where practical and encode explicitly at the receiving boundary. Use protocol- and framework-supported conversion facilities, preserve malformed-input policy, and validate byte-oriented length limits against actual encoded bytes. Exercise multilingual round-trips. Avoid inserting redundant transcoding layers where a consistent format already exists.",
    "exceptions": "Systems may legitimately exchange binary data, handle legacy encodings or intentionally preserve raw bytes for compatibility or forensics. An explicit and consistently enforced boundary conversion is appropriate; changing every legacy store to UTF-8 is not a prerequisite for a correct design. A Unicode normalization policy is separate from text decoding.",
    "supportingPublications": [
        "code-complete-2e"
    ],
    "reporter": null
} satisfies PublishedSignalSeed;

export const signalSetSlugs: readonly SignalSetSlug[] = ['code-complete-2e'];
export default signal;
