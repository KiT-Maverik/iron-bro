import assert from 'node:assert/strict';
import { test } from 'node:test';

import { qaContent } from './qa.content';
import { performanceMetricQuestions } from './performanceMetricQuestions';

test('all four performance metric tooltip explanations come from the canonical Q&A data', () => {
    assert.ok(qaContent.categories.some((category) => category.id === 'metrics'));
    const metricItems = qaContent.items.filter((item) => item.category === 'metrics');
    assert.equal(metricItems.length, 4);
    const consensus = performanceMetricQuestions.find((item) => item.id === 'metric-consensus');
    assert.match(consensus?.answer ?? '', /too-expensive-to-fix/);
    assert.match(consensus?.answer ?? '', /negative owner verdict/);
    for (const item of performanceMetricQuestions) {
        assert.ok(metricItems.includes(item), item.id);
        assert.ok(item.question.length > 10);
        assert.ok(item.answer.length > 100);
        assert.doesNotMatch(item.answer, /log10|Math\.log|[0-9]\s*[+*/]\s*[0-9]/);
    }
});
