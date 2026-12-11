import assert from 'node:assert/strict';
import { test } from 'node:test';

import { qaContent } from './qa.content';
import {
    cardMetricKindForQuestionId,
    cardMetricQuestionHref,
    cardMetricQuestionIds,
    performanceMetricQuestions,
} from './performanceMetricQuestions';

test('card metrics navigate to canonical Q&A definitions', () => {
    assert.ok(qaContent.categories.some((category) => category.id === 'metrics'));
    const metricItems = qaContent.items.filter((item) => item.category === 'metrics');
    assert.equal(metricItems.length, 6);
    assert.equal(metricItems[0]?.id, 'metric-overview');
    assert.equal(metricItems[0]?.question, 'What do performance metrics measure?');
    assert.match(metricItems[0]?.answer ?? '', /potential engineering problem/);
    assert.match(metricItems[0]?.answer ?? '', /improve the quality/);
    assert.deepEqual(
        Object.keys(cardMetricQuestionIds).sort(),
        ['served', 'weight', 'rating', 'consensus', 'score'].sort(),
    );
    for (const [kind, id] of Object.entries(cardMetricQuestionIds)) {
        assert.ok(metricItems.some((item) => item.id === id), kind);
        assert.equal(cardMetricQuestionHref(kind as keyof typeof cardMetricQuestionIds), `/qa?category=metrics#${id}`);
        assert.equal(cardMetricKindForQuestionId(id), kind);
        const metricNames: Record<string, string> = {
            served: 'Served',
            weight: 'Weight',
            rating: 'Rating',
            consensus: 'Consensus',
            score: 'Performance Score',
        };
        const expectedName = metricNames[kind];
        assert.ok(expectedName);
        const metricQuestion = metricItems.find((item) => item.id === id);
        assert.equal(metricQuestion?.question.includes(`"${expectedName}"`), true);
    }
    assert.equal(cardMetricKindForQuestionId('unrelated-question'), undefined);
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
