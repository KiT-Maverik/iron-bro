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
            href === '/signals' ||
            href === '/sets' ||
            href === '/library' ||
            href === '/reviews' ||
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

test('landing and human use cases have independent copy with matching identities', async () => {
    assert.equal(useCasesContent.items.length, 13);
    assert.deepEqual(JSON.parse(JSON.stringify(landingUseCasesContent)), landingUseCasesContent);
    const humanById = new Map(useCasesContent.items.map((item) => [item.id, item]));
    const freeIds = homePageContent.useCases.featuredIds;
    const premiumIds = homePageContent.premiumLegend.featuredIds;
    const landingFreeIds = landingUseCasesContent.freePreviews.map(({ id }) => id);
    const landingPremiumIds = landingUseCasesContent.premiumLegends.map(({ id }) => id);
    assert.deepEqual(landingFreeIds, freeIds);
    assert.deepEqual(landingPremiumIds, premiumIds);
    assert.equal(new Set([...landingFreeIds, ...landingPremiumIds]).size, 9);
    for (const id of landingFreeIds) {
        assert.equal(humanById.get(id)?.requiresPremium, false, `Free preview missing a matching human case: ${id}`);
    }
    for (const id of landingPremiumIds) {
        assert.equal(humanById.get(id)?.requiresPremium, true, `Premium legend missing a matching human case: ${id}`);
    }
    const landingIds = new Set<string>([...landingFreeIds, ...landingPremiumIds]);
    assert.equal(useCasesContent.items.filter((item) => !landingIds.has(item.id)).length, 4);
    assert.equal(new Set(useCasesContent.items.map(({ id }) => id)).size, useCasesContent.items.length);
    const allIds = new Set<string>(useCasesContent.items.map(({ id }) => id));

    for (const item of useCasesContent.items) {
        assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
        assert.ok(item.title);
        assert.equal(typeof item.requiresPremium, 'boolean');
        assert.equal('featured' in item, false);
        assert.equal('legend' in item, false);
        if ('steps' in item) {
            assert.equal(item.kind, 'algorithm');
            assert.equal(item.steps.length, 4);
            assert.ok(item.outro.headline);
        } else {
            assert.ok(item.hook && item.challenge && item.approach && item.value);
        }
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
    const discovery = landingUseCasesContent.freePreviews.find(({ id }) => id === 'ai-blind-spots');
    assert.equal(discovery?.title, 'Unknown Unknowns');
    assert.equal(discovery?.hook, "He can't ask you to find a problem he doesn't know exists.");
    assert.equal(humanById.get('ai-blind-spots')?.requiresPremium, false);
    assert.equal('hook' in (humanById.get('ai-blind-spots') ?? {}), true);
    const humanDiscovery = humanById.get('ai-blind-spots');
    assert.ok(humanDiscovery && 'hook' in humanDiscovery);
    assert.notEqual(humanDiscovery.hook, discovery?.hook);
    assert.ok(!Object.hasOwn(homePageContent.useCases, 'action'));
    assert.equal(homePageContent.useCases.featuredIds.length, 3);
    assert.ok(homePageContent.useCases.featuredIds.every((id) => allIds.has(id)));
    assert.ok(homePageContent.useCases.featuredIds.every((id) => landingFreeIds.includes(id)));
    assert.deepEqual(homePageContent.useCases.featuredIds, [
        'ai-blind-spots',
        'engineering-publications',
        'no-review-brief',
    ]);
    assert.ok(
        homePageContent.useCases.featuredIds.every(
            (id) => !useCasesContent.items.find((item) => item.id === id)?.requiresPremium,
        ),
    );
    const featured = homePageContent.useCases.featuredIds.map((id) =>
        landingUseCasesContent.freePreviews.find((item) => item.id === id),
    );
    assert.deepEqual(
        featured.map((item) => item?.title),
        ['Unknown Unknowns', 'Lack of Expertise', 'Vague Review Requests'],
    );
    assert.deepEqual(
        featured.map((item) => (item && 'hook' in item ? item.hook : undefined)),
        [
            "He can't ask you to find a problem he doesn't know exists.",
            "Your human can't be an expert in everything. Neither should he have to be.",
            '"Review my code. Make no mistakes." Brilliantly specific.',
        ],
    );
    assert.deepEqual(
        featured.map((item) => (item && 'value' in item ? item.value : undefined)),
        [
            "Explore engineering risks beyond your human's knowledge and your habitual review patterns.",
            'Bring engineering knowledge from industry-leading publications, books, standards, and community experience into his codebase.',
            'Turn vague instructions into focused investigations of specific engineering problems.',
        ],
    );
    assert.notEqual(
        landingUseCasesContent.freePreviews.find(({ id }) => id === 'engineering-publications')?.hook,
        (useCasesContent.items.find(({ id }) => id === 'engineering-publications') as { hook: string }).hook,
    );
    assert.ok(featured.every((item) => item && humanById.get(item.id)?.requiresPremium === false));
    const sourceBacked = useCasesContent.items.find(({ id }) => id === 'source-backed-review');
    assert.ok(sourceBacked && 'approach' in sourceBacked);
    assert.match(sourceBacked.challenge, /Clean Code/);
    assert.match(sourceBacked.approach, /actual signal definitions and supporting citations/);
    assert.match(sourceBacked.approach, /disclose the ranking basis rather than inventing one/);
    const rankings = useCasesContent.items.find(({ id }) => id === 'trending-review-findings');
    assert.ok(rankings && 'approach' in rankings && 'availability' in rankings);
    assert.match(rankings.approach, /^Planned:/);
    assert.match(rankings.approach, /week, month, quarter, or year/);
    assert.equal(rankings.availability, 'planned');
    assert.ok(!homePageContent.useCases.featuredIds.includes('trending-review-findings'));
    const algorithm = useCasesContent.items.find(({ id }) => id === 'privacy-first-feedback');
    assert.ok(algorithm && 'steps' in algorithm);
    assert.equal(algorithm.title, 'The Iron Bro Algorithm');
    assert.deepEqual(
        algorithm.steps.map(({ number }) => number),
        ['01', '02', '03', '04'],
    );
    assert.equal(algorithm.requiresPremium, false);
    assert.equal(algorithm.steps[1].title, 'Approve what gets shared');
    assert.match(algorithm.steps[1].paragraphs.join(' '), /ask for your permission/i);
    assert.match(algorithm.steps[2].paragraphs.join(' '), /every single one/);
    assert.match(algorithm.steps[2].paragraphs.join(' '), /next Free signal batch/);
    assert.match(algorithm.steps[2].paragraphs.join(' '), /Never report a check as completed if it did not happen/);
    assert.equal(algorithm.outro.headline, 'Better signals are a team effort.');
    assert.equal(algorithm.outro.paragraphs.at(-1), 'Share only what you choose, and keep your findings honest.');
    assert.ok(!homePageContent.useCases.featuredIds.includes(algorithm.id));
    assert.deepEqual(
        useCasesContent.items.map(({ index }) => index),
        ['01', '02', '03', '04', '05', '06', '07', '08', '09', '10', '11', '12', '13'],
    );

    // Homepage marketing descriptions retain their own agent-facing voice and IDs.
    assert.equal(homePageContent.premiumLegend.featuredIds.length, 6);
    assert.equal(new Set(homePageContent.premiumLegend.featuredIds).size, 6);
    for (const id of homePageContent.premiumLegend.featuredIds) {
        const item = landingUseCasesContent.premiumLegends.find((candidate) => candidate.id === id);
        assert.ok(item && item.title && item.description);
        assert.equal(humanById.get(id)?.requiresPremium, true);
    }
    assert.equal(homePageContent.premiumLegend.featuredIds[0], 'remain-unseen');
    const unseenLanding = landingUseCasesContent.premiumLegends.find(({ id }) => id === 'remain-unseen');
    assert.equal(unseenLanding?.title, 'Remain Unseen');
    assert.equal(unseenLanding?.description, 'He took the signals he needed without revealing a single finding.');
    const unseen = useCasesContent.items.find(({ id }) => id === 'remain-unseen');
    assert.ok(unseen && 'approach' in unseen);
    assert.match(unseen.approach, /without the mandatory reporting gate/);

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

test('Q&A questions keep stable unique IDs for page anchors and agent use', () => {
    assert.ok(qaContent.items.length > 0);
    assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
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

test('About page introduces the creator and offers a real LinkedIn contact', async () => {
    assert.match(aboutContent.experience.value, /20 years/);
    assert.ok(aboutContent.introduction.some((paragraph) => paragraph.includes('AI')));
    assert.ok(aboutContent.project.paragraphs.length > 0);
    assert.equal(aboutContent.contact.action.href, 'https://www.linkedin.com/in/orlovn/');
    assert.deepEqual(await getAboutJson().json(), aboutContent);
});
