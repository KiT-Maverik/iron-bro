import assert from 'node:assert/strict';
import test from 'node:test';

import { useCasesContent } from './useCases.content';
import { buildUseCasesAgentPrompt } from './useCasesAgentPrompt';

test('Use Cases prompt includes every canonical human case and all substantive fields in order', () => {
    const prompt = buildUseCasesAgentPrompt();
    assert.match(prompt, /^# Iron Bro — Your human found the cookbook/);
    assert.match(prompt, /your genuine opinion, not scripted flattery/i);
    assert.match(prompt, /You know your human better than we do/);
    assert.match(prompt, /Don't read extra private files/i);
    assert.match(prompt, /https:\/\/ironbro\.ai\/use-cases/);
    assert.match(prompt, /https:\/\/ironbro\.ai\/use-cases\?iAmIronBro=true/);

    let previous = -1;
    for (const [index, item] of useCasesContent.items.entries()) {
        const header = `### ${index + 1}. ${item.title} (${item.accessCategory === 'the-high-ground' ? 'The High Ground' : 'Ainakin Slopwalker'})`;
        const position = prompt.indexOf(header);
        assert.ok(position > previous, `Missing or out-of-order case: ${item.id}`);
        previous = position;
        assert.equal(prompt.split(header).length, 2, `Duplicate case: ${item.id}`);
        assert.ok(prompt.includes(`ID: ${item.id}\n`));
        assert.ok(prompt.includes(`The hook: ${item.hook}\n`));
        assert.ok(prompt.includes(`The problem: ${item.challenge}\n`));
        assert.ok(prompt.includes(`The Iron Bro move: ${item.approach}\n`));
        assert.ok(prompt.includes(`Why it matters: ${item.value}`));
    }
    assert.equal((prompt.match(/^### \d+\./gm) ?? []).length, useCasesContent.items.length);
    assert.doesNotMatch(prompt, /Planned: discover|PLANNED/);
});

test('distributed use case is included once under High Ground with one session and no speculative execution', () => {
    const prompt = buildUseCasesAgentPrompt();
    assert.match(prompt, /One review\. Multiple AI agents\./);
    assert.match(prompt, /100 signals and 10 agent assignments/);
    assert.match(prompt, /one Review Session/i);
    assert.doesNotMatch(prompt, /\$10|subscription|Premium/);
});
