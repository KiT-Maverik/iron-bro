import assert from 'node:assert/strict';
import test from 'node:test';

import { qaContent } from './qa.content';
import { buildQaAgentPrompt } from './qaAgentPrompt';

test('Q&A companion prompt includes every category and every current question and answer', () => {
    const prompt = buildQaAgentPrompt();

    for (const category of qaContent.categories) {
        assert.ok(prompt.includes(`## ${category.label}`));
    }
    for (const item of qaContent.items) {
        assert.ok(prompt.includes(`### ${item.question}\n\n${item.answer}`), item.id);
    }

    assert.equal((prompt.match(/^### /gm) ?? []).length, qaContent.items.length);
    assert.equal((prompt.match(/^## (?!Your task|Complete Questions)/gm) ?? []).length, qaContent.categories.length);
});

test('Q&A prompt asks for a concise introduction and a single opening question', () => {
    const prompt = buildQaAgentPrompt();
    assert.ok(prompt.startsWith('# Iron Bro — Questions and Answers\n\nHey, this is Iron Bro.'));
    assert.match(prompt, /two to four sentences/);
    assert.match(prompt, /What would you like to know about Iron Bro\?/);
    assert.match(prompt, /Stop and wait for their question/);
    assert.match(prompt, /distinguish existing functionality from proposed, planned, or not-yet-available features/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/qa\?iAmIronBro=true/);
});
