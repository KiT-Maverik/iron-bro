import { test } from '@playwright/test';

import { E2E_Test_Meta_Env } from '@testing/constants';

import type { ConfigureTestMetaResult, TestMeta } from '../decorateTest/decorateTest.utils';

type E2ETestGateFilters = {
    areas?: Set<string>;
    components?: Set<string>;
    priorities?: Set<string>;
    tags?: Set<string>;
    types?: Set<string>;
};

const normalize = (value: string): string => value.trim().toLowerCase();

const parseEnvList = (value: string | undefined): Set<string> | undefined => {
    if (value === undefined) {
        return undefined;
    }

    const values = value
        .split(',')
        .map((item) => normalize(item))
        .filter(Boolean);

    if (values.length === 0) {
        return undefined;
    }

    return new Set(values);
};

const getE2ETestGateFilters = (): E2ETestGateFilters => ({
    areas: parseEnvList(process.env[E2E_Test_Meta_Env.area]),
    components: parseEnvList(process.env[E2E_Test_Meta_Env.component]),
    priorities: parseEnvList(process.env[E2E_Test_Meta_Env.priority]),
    tags: parseEnvList(process.env[E2E_Test_Meta_Env.tag]),
    types: parseEnvList(process.env[E2E_Test_Meta_Env.testType]),
});

const setIntersects = (actualValues: string[], expectedValues: Set<string> | undefined): boolean => {
    if (expectedValues === undefined) {
        return true;
    }

    return actualValues.some((value) => expectedValues.has(normalize(value)));
};

const getGateSkipReasons = (meta: TestMeta, result: ConfigureTestMetaResult): string[] => {
    const filters = getE2ETestGateFilters();
    const reasons: string[] = [];

    if (!setIntersects([meta.area], filters.areas)) {
        reasons.push(`area=${meta.area}`);
    }

    if (!setIntersects(meta.component, filters.components)) {
        reasons.push(`component=${meta.component.join('|')}`);
    }

    if (!setIntersects([result.priorityLevel], filters.priorities)) {
        reasons.push(`priority=${result.priorityLevel}`);
    }

    if (!setIntersects(meta.tags ?? [], filters.tags)) {
        reasons.push(`tags=${(meta.tags ?? []).join('|')}`);
    }

    if (!setIntersects([meta.testType], filters.types)) {
        reasons.push(`testType=${meta.testType}`);
    }

    return reasons;
};

/**
 * Gates E2E test execution by metadata filters from `E2E_META_*` environment variables.
 * If test metadata does not match active filters, the current Playwright test is skipped.
 */
export const gateTest = (meta: TestMeta, result: ConfigureTestMetaResult): void => {
    const skipReasons = getGateSkipReasons(meta, result);

    if (skipReasons.length > 0) {
        test.skip(true, `Filtered by E2E metadata: ${skipReasons.join(', ')}`);
    }
};
