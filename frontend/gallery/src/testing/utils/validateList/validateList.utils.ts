const toUniqueDifference = <T extends string>(source: readonly T[], comparedTo: Set<string>): T[] => {
    const seen = new Set<T>();

    return source.filter((field) => {
        if (comparedTo.has(field) || seen.has(field)) {
            return false;
        }

        seen.add(field);
        return true;
    });
};

/**
 * Compares canon and target field lists and highlights structural differences.
 */
export const validateList = (canon: unknown, target: readonly string[]) => {
    if (!Array.isArray(canon)) throw new Error('Canon is not a string array: ' + JSON.stringify(canon));

    const normalizedCanon = canon;
    const canonSet: Set<string> = new Set(normalizedCanon);
    const targetSet: Set<string> = new Set(target);

    const log = {
        canon: [...normalizedCanon],
        target: [...target],
        extraRecords: toUniqueDifference([...target], canonSet),
        missingRecords: toUniqueDifference([...normalizedCanon], targetSet),
        sameLength: normalizedCanon.length === target.length,
    };

    if (log.extraRecords.length > 0 || log.missingRecords.length > 0 || !log.sameLength) {
        throw new Error(`Error validating list: ${JSON.stringify(log, null, 2)}`);
    }
};
