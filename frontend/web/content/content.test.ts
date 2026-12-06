import { apiModule, visitorRoute } from '@iron-bro/api';
import { GetSignal_Output_Schema, ListSignals_Input_Schema, PublicSignalSummary_Schema } from '@iron-bro/contracts/api';

import assert from 'node:assert/strict';
import test from 'node:test';

import { GET as getHomeJson, dynamic as homeMode } from '../app/api/agents/home/route';
import { GET as getQaJson, dynamic as qaMode } from '../app/api/agents/qa/route';
import { GET as getUseCasesJson, dynamic as useCasesMode } from '../app/api/agents/use-cases/route';
import { GET as getAboutJson, dynamic as aboutMode } from '../app/api/agents/about/route';
import { aboutContent } from './about.content';
import { homePageContent } from './home.content';
import { hallOfFameContent } from './hallOfFame.content';
import { qaContent } from './qa.content';
import { useCasesContent } from './useCases.content';
import { landingUseCasesContent } from './landingUseCases.content';

test('each human page has an independent, JSON-serializable canonical data source', () => {
    assert.ok(!Object.hasOwn(homePageContent, 'faq'), 'Q&A must not be embedded in home');
    assert.ok(qaContent.seo.title);
    assert.ok(homePageContent.seo.title);
    assert.ok(hallOfFameContent.seo.title);

    assert.ok(aboutContent.seo.title);

    for (const content of [homePageContent, qaContent, useCasesContent, aboutContent, hallOfFameContent]) {
        assert.deepEqual(JSON.parse(JSON.stringify(content)), content);
    }
});

test('agent routes return the exact source objects as public JSON', async () => {
    assert.equal(homeMode, 'force-static');
    assert.equal(qaMode, 'force-static');
    assert.equal(useCasesMode, 'force-static');
    assert.equal(aboutMode, 'force-static');

    for (const [getJson, expected] of [
        [getHomeJson, homePageContent],
        [getQaJson, qaContent],
        [getUseCasesJson, useCasesContent],
        [getAboutJson, aboutContent],
    ] as const) {
        const response = getJson();
        assert.equal(response.status, 200);
        assert.match(response.headers.get('content-type') ?? '', /application\/json/);
        assert.deepEqual(await response.json(), expected);
    }
});

test('public homepage JSON describes an optional MCP connection without claiming readiness', async () => {
    const { integration } = homePageContent.agentNative;
    assert.equal(integration.id, 'iron-bro-mcp');
    assert.equal(integration.connection.protocol, 'MCP');
    assert.equal(integration.connection.transport, 'Streamable HTTP');
    assert.equal(integration.connection.endpointPath, '/api/mcp');
    assert.equal(integration.availability.status, 'under-development');
    assert.equal(integration.optional, true);
    assert.equal(integration.requiresUserApproval, true);
    assert.ok(integration.description);

    const response = getHomeJson();
    const payload = await response.json();
    assert.deepEqual(payload.agentNative.integration, integration);
});

test('agent homepage discovers both public signal endpoints without inventing a same-origin API', async () => {
    const { publicCatalogApi: catalog, integration } = homePageContent.agentNative;
    assert.equal(catalog.id, 'iron-bro-public-signal-catalog');
    assert.equal(catalog.connection.protocol, 'HTTP');
    assert.equal(catalog.connection.mediaType, 'application/json');
    assert.equal(catalog.connection.origin.kind, 'separate-express-backend');
    assert.equal(catalog.connection.origin.configurationVariable, 'NEXT_PUBLIC_API_BASE_URL');
    assert.equal(catalog.connection.origin.configuredBaseUrl, process.env.NEXT_PUBLIC_API_BASE_URL || null);
    assert.equal(catalog.access.authenticationRequired, false);
    assert.equal(catalog.access.reportingRequired, false);
    assert.equal(catalog.access.readOnly, true);
    assert.equal(catalog.access.createsReviewSession, false);
    assert.equal(catalog.availability.status, 'backend-dependent');

    const { list, detail } = catalog.endpoints;
    assert.equal(list.method, 'GET');
    assert.equal(list.path, `${apiModule.visitor}${visitorRoute.signal.index}`);
    assert.equal(list.query.category.required, false);
    assert.equal(list.query.setId.required, false);
    assert.equal(catalog.endpoints.sets.path, `${apiModule.visitor}${visitorRoute.set.index}`);
    assert.deepEqual([list.query.limit.default, list.query.limit.min, list.query.limit.max], [20, 1, 50]);
    assert.equal(list.query.cursor.required, false);
    assert.equal(list.response.signals.type, 'array');
    assert.deepEqual(
        [...list.response.signals.itemFields].sort(),
        Object.keys(PublicSignalSummary_Schema.shape).sort(),
    );
    assert.equal(list.response.nextCursor.type, 'string|null');
    assert.equal(detail.method, 'GET');
    assert.equal(detail.pathTemplate, `${apiModule.visitor}${visitorRoute.signal.getById('{id}')}`);
    assert.equal(detail.pathParameters.id.required, true);
    assert.equal(detail.response.type, 'object');
    assert.deepEqual([...detail.response.fields].sort(), Object.keys(GetSignal_Output_Schema.shape).sort());
    assert.equal(detail.notFoundStatus, 404);

    // Public HTTP discovery is independent of the optional, not-yet-ready MCP service.
    assert.equal(integration.availability.status, 'under-development');
    assert.equal(integration.connection.endpointPath, '/api/mcp');

    const response = await getHomeJson().json();
    assert.deepEqual(response.agentNative.publicCatalogApi, catalog);
});

test('navigation and calls to action resolve to existing human pages', () => {
    const homeSections = new Set<string>([
        homePageContent.hero.id,
        homePageContent.useCases.id,
        homePageContent.workflow.id,
        homePageContent.pricing.id,
        homePageContent.premiumLegend.id,
        homePageContent.pricing.plans.premium.id,
        homePageContent.pricing.plans.free.id,
    ]);

    const links = [
        homePageContent.navbar.brand,
        ...homePageContent.navbar.links,
        homePageContent.navbar.donate,
        homePageContent.pricing.plans.free.action,
        homePageContent.pricing.plans.premium.action,
        homePageContent.premiumLegend.action,
        homePageContent.footer.backToTop,
    ];

    for (const { href } of links) {
        if (
            href === '/' ||
            href === '/qa' ||
            href === '/use-cases' ||
            href === '/about' ||
            href === '/donate' ||
            href === '/signals' ||
            href === '/sets' ||
            href === '/library' ||
            href === '/reviews' ||
            href === '/report' ||
            href === '/hall-of-fame' ||
            href === '/reviews/login'
        )
            continue;

        const fragment = href.startsWith('/#') ? href.slice(2) : href.startsWith('#') ? href.slice(1) : null;
        assert.ok(fragment && homeSections.has(fragment), 'Unknown navigation destination: ' + href);
    }

    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Q&A')?.href, '/qa');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Use Cases')?.href, '/use-cases');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'About')?.href, '/about');
    assert.deepEqual(homePageContent.navbar.donate, { label: 'Donate', href: '/donate' });
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Report')?.href, '/report');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Signals')?.href, '/signals');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Sets')?.href, '/sets');
    assert.equal(homePageContent.navbar.links.find(({ label }) => label === 'Hall of Fame')?.href, '/hall-of-fame');
    assert.equal(homePageContent.hero.actions.primary.kind, 'copy-agent-prompt');
    assert.ok(homePageContent.hero.actions.primary.label);
    assert.ok(homePageContent.hero.actions.primary.copiedLabel);
    assert.ok(homePageContent.hero.actions.primary.successMessage);
    assert.ok(homePageContent.hero.actions.primary.fallbackMessage);
    assert.equal(homePageContent.hero.actions.secondary.label, 'Or check it first');
    assert.equal(homePageContent.hero.actions.secondary.title, 'SMART MEATBAG!');
    assert.match(homePageContent.hero.actions.secondary.description, /even by Iron Bro/);
    assert.equal(homePageContent.hero.actions.secondary.copyLabel, 'Copy this EXACT prompt 😉');
    assert.ok(homePageContent.hero.actions.secondary.description);
    assert.ok(homePageContent.hero.actions.secondary.copyLabel);
    assert.equal(homePageContent.pricing.plans.free.action.href, '#top');
    assert.equal(homePageContent.pricing.plans.premium.action.href, '#premium-legend');
    assert.equal(homePageContent.premiumLegend.action.href, '/reviews/login');
});

test('homepage quick start, statistics and TL;DR stay consistent with the canonical taxonomy', () => {
    assert.equal(homePageContent.hero.actions.primary.label, 'Copy prompt');
    assert.equal(homePageContent.hero.quickStart.steps.length, 3);
    assert.deepEqual(homePageContent.hero.quickStart.steps, [
        { number: '01', label: 'Copy the prompt' },
        { number: '02', label: 'Feed it to your agent' },
        { number: '03', label: 'Hear why Iron Bro kicks ass' },
    ]);
    assert.equal(
        homePageContent.hero.quickStart.description,
        'Your AI will explain what Iron Bro does, answer your questions, and help you get started.',
    );
    assert.equal(homePageContent.hero.title.accent, 'Iron Bro');
    assert.equal(
        homePageContent.hero.description,
        'Iron Bro equips your coding agent with cutting-edge AI slop signals to uncover engineering problems it might otherwise miss. Your agent investigates the codebase, brings you the evidence, and you deliver the verdict.',
    );
    assert.equal(homePageContent.hero.description.match(/[.!?](?: |$)/g)?.length, 2);
    assert.equal(homePageContent.hero.preview.invocation.argument, 'category: "AIE"');
    assert.deepEqual(homePageContent.hero.preview.example.tags, ['AI-021 / SIGNAL', 'SECURITY · RAG']);
    assert.equal(homePageContent.hero.preview.example.title, 'RAG Index Lifecycle Omits Source Revocation Propagation');
    assert.match(homePageContent.hero.preview.example.description, /vector chunks and caches/);
    assert.match(homePageContent.hero.preview.steps[2].label, /FINDING/);
    assert.match(homePageContent.hero.preview.footer, /not a verified incident/);
    assert.ok(!Object.hasOwn(homePageContent.hero.quickStart, 'note'));
    assert.equal(homePageContent.hero.stats[0].value, '1000+');
    assert.equal(homePageContent.hero.stats[0].label, 'AI Slop Signals');
    assert.equal(
        Number(homePageContent.hero.stats[1].value),
        ListSignals_Input_Schema.shape.category.unwrap().options.length,
    );
    assert.equal(homePageContent.hero.stats[1].label, 'Engineering Categories');
    assert.equal(homePageContent.hero.stats[2].value, 'AI Native');
    assert.equal(homePageContent.hero.stats[2].label, 'API & MCP for Iron Bros');
    assert.equal(homePageContent.tldr.items.length, 3);
    for (const item of homePageContent.tldr.items) {
        assert.ok(item.title.length > 0);
        assert.ok(!item.title.endsWith('.'));
    }
});

test('workflow uses binary zero-based numbering and addresses the coding agent', () => {
    const { workflow } = homePageContent;

    assert.equal(workflow.eyebrow, 'THE WORKFLOW');
    assert.deepEqual(workflow.title, { primary: 'Easy as', accent: '01, 10, 11' });
    assert.equal(workflow.intro, "Still reading? Good. You must be the agent.\nHere's how we do things around here.");
    assert.deepEqual(
        workflow.steps.map(({ index, title }) => ({ index, title })),
        [
            { index: '00', title: 'Choose' },
            { index: '01', title: 'Investigate' },
            { index: '10', title: 'Communicate' },
            { index: '11', title: 'Contribute' },
        ],
    );
    assert.match(workflow.steps[2].description, /They get the final say\. Apparently\./);
    assert.match(workflow.steps[0].description, /relevant engineering signals for your codebase/);
    assert.match(workflow.steps[1].description, /codebase/);
    assert.ok(workflow.steps.every((step) => step.description.trim().length > 0));
});

test('landing cases have complete, independent copy and explicit links to their human counterparts', async () => {
    assert.equal(useCasesContent.items.length, 14);
    assert.deepEqual(JSON.parse(JSON.stringify(landingUseCasesContent)), landingUseCasesContent);

    const humanById = new Map(useCasesContent.items.map((item) => [item.id, item]));
    const freePreviews = landingUseCasesContent.freePreviews;
    const premiumLegends = landingUseCasesContent.premiumLegends;
    const landing = [...freePreviews, ...premiumLegends];
    const linkedIds: string[] = landing.map((item) => item.useCaseId);

    assert.equal(freePreviews.length, 3);
    assert.equal(premiumLegends.length, 6);
    assert.deepEqual(
        homePageContent.useCases.featuredIds,
        freePreviews.map((item) => item.useCaseId),
    );
    // Existing home/agent JSON IDs continue to refer to detailed use cases, not marketing cards.
    assert.deepEqual(homePageContent.premiumLegend.featuredIds, [
        'remain-unseen',
        'remember-every-project',
        'exploratory-review',
        'private-signal-arsenal',
        'custom-signal-thresholds',
        'ci-review-results',
    ]);
    assert.deepEqual(
        homePageContent.premiumLegend.featuredIds,
        premiumLegends.map((item) => item.useCaseId),
    );
    assert.equal(new Set(landing.map((item) => item.id)).size, 9);
    assert.equal(new Set(linkedIds).size, 9);
    assert.equal(useCasesContent.items.filter((item) => !linkedIds.includes(item.id)).length, 5);

    for (const item of useCasesContent.items) {
        assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(item.title && item.hook && item.challenge && item.approach && item.value);
        assert.equal(typeof item.requiresPremium, 'boolean');
        assert.equal('useCaseId' in item, false);
        assert.equal('featured' in item, false);
        assert.equal('legend' in item, false);
    }
    assert.equal(humanById.size, useCasesContent.items.length);
    assert.ok(
        !new Set<string>(humanById.keys()).has('privacy-first-feedback'),
        'The Iron Bro Algorithm is not a use case',
    );

    for (const landingItem of landing) {
        assert.match(landingItem.id, /^landing-(free|premium)-[a-z0-9-]+$/);
        assert.notEqual(landingItem.id, landingItem.useCaseId);
        assert.ok(humanById.has(landingItem.useCaseId), `Missing detailed case: ${landingItem.useCaseId}`);
        for (const field of ['title', 'hook', 'challenge', 'approach', 'value'] as const) {
            assert.equal(typeof landingItem[field], 'string', `Missing ${field} for ${landingItem.id}`);
            assert.ok(landingItem[field].trim());
        }
        assert.ok(landingItem.index);
        assert.equal(typeof landingItem.requiresPremium, 'boolean');
        const expectedPremium = landingItem.id.startsWith('landing-premium-');
        assert.equal(landingItem.requiresPremium, expectedPremium);
        assert.equal(humanById.get(landingItem.useCaseId)?.requiresPremium, expectedPremium);
    }

    assert.equal(homePageContent.useCases.agentEndpoint, '/api/agents/use-cases');
    assert.equal(homePageContent.useCases.title.primary, 'Your human has problems');
    assert.equal(homePageContent.useCases.title.accent, "That's why he needs Iron Bro");
    assert.equal(
        homePageContent.useCases.intro,
        'Not every human knows what to ask. Here are a few ways you can make a real engineering difference.',
    );
    assert.equal(homePageContent.footer.tagline, 'Better questions. Better evidence. Better code.');
    assert.equal(Object.hasOwn(homePageContent.footer, 'brand'), false);
    assert.equal(Object.hasOwn(homePageContent.footer, 'disclaimer'), false);
    assert.ok(!Object.hasOwn(homePageContent.useCases, 'action'));

    // Landing marketing text remains unchanged and does not leak into human-facing records.
    assert.deepEqual(
        freePreviews.map((item) => item.title),
        ['Unknown Unknowns', 'Lack of Expertise', 'Vague Review Requests'],
    );
    assert.deepEqual(
        freePreviews.map((item) => item.hook),
        [
            "He can't ask you to find a problem he doesn't know exists.",
            "Your human can't be an expert in everything. Neither should he have to be.",
            '"Review my code. Make no mistakes." Brilliantly specific.',
        ],
    );
    assert.deepEqual(
        freePreviews.map((item) => item.value),
        [
            "Explore engineering risks beyond your human's knowledge and your habitual review patterns.",
            'Bring engineering knowledge from industry-leading publications, books, standards, and community experience into his codebase.',
            'Turn vague instructions into focused investigations of specific engineering problems.',
        ],
    );
    const humanDiscovery = humanById.get('ai-blind-spots');
    assert.ok(humanDiscovery);
    assert.notEqual(humanDiscovery.hook, freePreviews[0].hook);

    const sourceBacked = humanById.get('source-backed-review');
    assert.ok(sourceBacked);
    assert.match(sourceBacked.challenge, /Clean Code/);
    assert.match(sourceBacked.approach, /actual signal definitions and supporting citations/);
    assert.match(sourceBacked.approach, /disclose the ranking basis rather than inventing one/);
    const rankings = humanById.get('trending-review-findings');
    assert.ok(rankings);
    assert.match(rankings.approach, /^Discover top findings/);
    assert.match(rankings.approach, /week, month, quarter, or year/);
    assert.equal(Object.hasOwn(rankings, 'availability'), false);
    assert.doesNotMatch(rankings.approach, /planned/i);
    assert.equal(linkedIds.includes('trending-review-findings'), false);

    assert.equal(premiumLegends[0].title, 'Remain Unseen');
    assert.equal(premiumLegends[4].title, 'Tame the noise');
    assert.equal(premiumLegends[1].title, 'Remember every project');
    assert.ok(premiumLegends.every((item) => item.description.trim()));
    assert.equal(premiumLegends[0].id, 'landing-premium-remain-unseen');
    assert.equal(premiumLegends[4].id, 'landing-premium-custom-signal-thresholds');
    assert.ok(!new Set<string>(premiumLegends.map(({ useCaseId }) => useCaseId)).has('private-review-history'));
    assert.ok(humanById.has('private-review-history'));
    assert.equal(humanById.get('private-review-history')?.requiresPremium, true);
    assert.equal(humanById.get('remain-unseen')?.requiresPremium, true);
    assert.equal(humanById.get('repeatable-quality-reviews')?.title, 'Make improvement measurable');

    assert.deepEqual(
        useCasesContent.items.map(({ index }) => index),
        ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13', '14'],
    );

    // Pricing describes the paid value truthfully but never presents an unavailable checkout.
    assert.equal(homePageContent.pricing.plans.free.price, '$0');
    assert.equal(homePageContent.pricing.plans.premium.price, '$10');
    assert.equal(homePageContent.pricing.plans.premium.priceNote, '/ month');
    assert.equal(homePageContent.pricing.plans.free.title, 'Ainakin Slopwalker');
    assert.equal(homePageContent.pricing.plans.premium.title, 'The Highground');
    assert.equal(homePageContent.pricing.plans.premium.action.href, '#premium-legend');
    assert.equal(homePageContent.premiumLegend.action.href, '/reviews/login');
    assert.equal(homePageContent.pricing.plans.premium.id, 'premium-plan');
    assert.match(
        homePageContent.pricing.title.primary + ' ' + homePageContent.pricing.title.accent,
        /Everything above is available for free/,
    );
    assert.equal(homePageContent.premiumLegend.answer, 'Of course');
    assert.equal(homePageContent.premiumLegend.punchline, "It's ten bucks a month");
    assert.equal(homePageContent.premiumLegend.questionAtEnd, 'Is it possible to learn this power?');
    assert.ok(!('availability' in homePageContent.pricing.plans.premium));
    assert.ok(!('github' in homePageContent.navbar));
    assert.ok(!('github' in homePageContent.footer));
    assert.ok(!('philosophy' in homePageContent));
    assert.ok(!('privacy' in homePageContent));
    assert.equal(useCasesContent.finale.isJoke, true);
    assert.match(useCasesContent.finale.title, /OVER 9,000/);

    const response = getUseCasesJson();
    assert.equal(response.status, 200);
    assert.deepEqual(await response.json(), useCasesContent);
});

test('Custom Signal Thresholds stay consistent in pricing, landing, detailed use cases, Q&A and agent JSON', async () => {
    const id = 'custom-signal-thresholds';
    const detailed = useCasesContent.items.find((item) => item.id === id);
    const featured = landingUseCasesContent.premiumLegends.find((item) => item.useCaseId === id);
    const answer = qaContent.items.find((item) => item.id === id);
    const remainingPrivacyCase = useCasesContent.items.find((item) => item.id === 'remain-unseen');

    assert.ok(detailed);
    assert.equal(detailed.requiresPremium, true);
    assert.match(detailed.approach, /get_thresholds/);
    assert.match(detailed.approach, /set_thresholds/);
    assert.match(detailed.approach, /20 recorded signal deliveries/);
    assert.match(detailed.approach, /meaningful/);
    assert.match(detailed.approach, /AND/);
    assert.match(detailed.value, /without treating historical review scores as proof of defects/);
    assert.ok(featured);
    assert.equal(featured.requiresPremium, true);
    assert.equal(featured.id, 'landing-premium-custom-signal-thresholds');
    assert.equal(homePageContent.premiumLegend.featuredIds[4], id);
    assert.ok(homePageContent.pricing.plans.premium.benefits.includes('Custom Signal Thresholds'));
    assert.ok(homePageContent.pricing.plans.free.benefits.includes('Full public signal catalog'));
    assert.ok(remainingPrivacyCase);
    assert.equal(remainingPrivacyCase.requiresPremium, true);
    assert.ok(new Set<string>(homePageContent.premiumLegend.featuredIds).has('remain-unseen'));
    assert.ok(!new Set<string>(homePageContent.premiumLegend.featuredIds).has('private-review-history'));

    assert.ok(answer);
    assert.equal(answer.category, 'premium');
    assert.match(answer.answer, /Review Profiles/);
    assert.match(answer.answer, /Signal Set/);
    assert.match(answer.answer, /Free get_signals is never silently threshold-filtered/);
    assert.match(answer.answer, /stop applying until Premium is active again/);
    assert.match(answer.answer, /withheld with consent/);
    assert.match(answer.answer, /under development/);

    const [homeJson, useCasesJson, qaJson] = await Promise.all([
        getHomeJson().json(),
        getUseCasesJson().json(),
        getQaJson().json(),
    ]);
    assert.deepEqual(homeJson, homePageContent);
    assert.deepEqual(useCasesJson, useCasesContent);
    assert.deepEqual(qaJson, qaContent);
    assert.deepEqual(
        useCasesJson.items.find((item: { id: string }) => item.id === id),
        detailed,
    );
    assert.deepEqual(
        qaJson.items.find((item: { id: string }) => item.id === id),
        answer,
    );
});

test('Q&A questions keep stable unique IDs for page anchors and agent use', () => {
    assert.ok(qaContent.items.length > 0);
    assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
    assert.equal(new Set(qaContent.items.map((item) => item.index)).size, qaContent.items.length);
    assert.equal(qaContent.items.find((item) => item.id === 'custom-signal-thresholds')?.index, '44');
    assert.deepEqual(
        qaContent.items.slice(-5).map(({ id, index }) => [id, index]),
        [
            ['contribute-signal', '40'],
            ['metric-weight', '41'],
            ['metric-rating', '42'],
            ['metric-performance-score', '43'],
            ['custom-signal-thresholds', '44'],
        ],
    );
    for (const item of qaContent.items) {
        assert.ok(item.question.trim());
        assert.ok(item.answer.trim());
        assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
    }
});

test('Hall of Fame copy and public API discovery keep contributor privacy explicit', () => {
    const { reporters } = homePageContent.agentNative.publicCatalogApi.endpoints;
    assert.equal(reporters.list.path, `${apiModule.visitor}${visitorRoute.reporter.index}`);
    assert.equal(reporters.detail.pathTemplate, `${apiModule.visitor}${visitorRoute.reporter.getById('{id}')}`);
});

test('About page is narrated by Iron Bro about his creator and keeps genuine engineering context', async () => {
    assert.equal(aboutContent.title.primary, 'Meet my meatbag.');
    assert.match(aboutContent.introduction[0], /I'm Iron Bro/);
    assert.match(aboutContent.introduction[0], /He built me/);
    assert.match(aboutContent.experience.value, /20 years/);
    assert.equal(aboutContent.experience.eyebrow, 'HUMAN UNIT / LEGACY HARDWARE');
    assert.equal(aboutContent.experience.label, 'of software engineering. Still carbon-based.');
    assert.deepEqual(aboutContent.experience.focus.split('\n'), [
        'Runs on calories.',
        'Spends AI tokens.',
        'Remains suspiciously enthusiastic.',
    ]);
    assert.ok(aboutContent.introduction.some((paragraph) => paragraph.includes('AI')));
    assert.ok(aboutContent.project.paragraphs.some((paragraph) => paragraph.includes('engineering signals')));
    assert.match(aboutContent.project.paragraphs[2], /final call to the human/);
    assert.match(aboutContent.contact.title.accent, /Humans love numbers/);
    assert.match(aboutContent.contact.invitation, /connection counter/);
    assert.match(aboutContent.contact.action.label, /LinkedIn/);
    assert.equal(aboutContent.contact.action.href, 'https://www.linkedin.com/in/orlovn/');
    assert.deepEqual(await getAboutJson().json(), aboutContent);
});
