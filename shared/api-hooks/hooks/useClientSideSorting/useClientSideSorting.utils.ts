const normalizeValue = (value: unknown): number | string => {
    if (typeof value === 'number') {
        return value;
    }

    if (value instanceof Date) {
        return value.getTime();
    }

    if (typeof value === 'string') {
        const maybeDate = Date.parse(value);
        return Number.isNaN(maybeDate) ? value.toLowerCase() : maybeDate;
    }

    if (typeof value === 'boolean') {
        return value ? 1 : 0;
    }

    return String(value ?? '');
};

export const compareValues = (left: unknown, right: unknown): number => {
    const normalizedLeft = normalizeValue(left);
    const normalizedRight = normalizeValue(right);

    if (typeof normalizedLeft === 'number' && typeof normalizedRight === 'number') {
        return normalizedLeft - normalizedRight;
    }

    return String(normalizedLeft).localeCompare(String(normalizedRight));
};
