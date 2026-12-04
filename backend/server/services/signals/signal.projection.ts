undefined
/**
 * JSONB reporter attribution and SQL JSONB source aggregates are persisted input.
 * Validate just those two nested trust boundaries; never parse a fresh outbound DTO.
 * Strict nested schemas reject extra account fields instead of exposing them on the wire.
 */
export function projectSignalNested<T extends { reporter: unknown; supportingPublications: unknown }>(signal: T) {
    return {
        ...signal,
        reporter: McpSignal_Schema.shape.reporter.parse(signal.reporter),
        supportingPublications: McpSignal_Schema.shape.supportingPublications.parse(signal.supportingPublications),
    };
}
