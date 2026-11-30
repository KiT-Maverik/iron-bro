import { test } from '@playwright/test';

import { decorateTest, type ConfigureTestMetaResult, type TestMeta } from '../decorateTest/decorateTest.utils';
import { gateTest } from '../gateTest/gateTest.utils';

export type E2ETestMeta = TestMeta;
export type E2ETestMetaResult = ConfigureTestMetaResult;

const toTestAnnotations = (
    meta: E2ETestMeta,
    result: E2ETestMetaResult,
): Array<{ type: string; description: string }> => {
    const suiteName = meta.component[0] ?? meta.area;

    return [
        ...result.labels.map((testLabel) => ({
            description: testLabel.value,
            type: testLabel.name,
        })),
        { description: meta.area, type: 'parentSuite' },
        { description: suiteName, type: 'suite' },
        { description: meta.testType, type: 'subSuite' },
    ];
};

export const applyE2EMeta = (meta: E2ETestMeta): E2ETestMetaResult => {
    const result = decorateTest(meta);

    test.info().annotations.push(...toTestAnnotations(meta, result));

    gateTest(meta, result);

    return result;
};
