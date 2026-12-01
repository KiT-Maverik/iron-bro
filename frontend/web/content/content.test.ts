import assert from "node:assert/strict";
import test from "node:test";

import { GET as getHomeJson, dynamic as homeMode } from "../app/api/agents/home/route";
import { GET as getQaJson, dynamic as qaMode } from "../app/api/agents/qa/route";
import { homePageContent } from "./home.content";
import { qaContent } from "./qa.content";

test("each human page has an independent, JSON-serializable canonical data source", () => {
  assert.ok(!Object.hasOwn(homePageContent, "faq"), "Q&A must not be embedded in home");
  assert.ok(qaContent.seo.title);
  assert.ok(homePageContent.seo.title);

  for (const content of [homePageContent, qaContent]) {
    assert.deepEqual(JSON.parse(JSON.stringify(content)), content);
  }
});

test("agent routes return the exact source objects as public JSON", async () => {
  assert.equal(homeMode, "force-static");
  assert.equal(qaMode, "force-static");

  for (const [getJson, expected] of [
    [getHomeJson, homePageContent],
    [getQaJson, qaContent],
  ] as const) {
    const response = getJson();
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /application\/json/);
    assert.deepEqual(await response.json(), expected);
  }
});

test("public homepage JSON describes an optional MCP connection without claiming readiness", async () => {
  const { integration } = homePageContent.agentNative;
  assert.equal(integration.id, "iron-bro-mcp");
  assert.equal(integration.connection.protocol, "MCP");
  assert.equal(integration.connection.transport, "Streamable HTTP");
  assert.equal(integration.connection.endpointPath, "/api/mcp");
  assert.equal(integration.availability.status, "under-development");
  assert.equal(integration.optional, true);
  assert.equal(integration.requiresUserApproval, true);
  assert.ok(integration.description);

  const response = getHomeJson();
  const payload = await response.json();
  assert.deepEqual(payload.agentNative.integration, integration);
});

test("navigation and calls to action resolve to the two human pages", () => {
  const homeSections = new Set([
    homePageContent.hero.id,
    homePageContent.philosophy.id,
    homePageContent.workflow.id,
    homePageContent.agentNative.id,
    homePageContent.pricing.id,
  ]);

  const links = [
    homePageContent.navbar.brand,
    ...homePageContent.navbar.links,
    ...Object.values(homePageContent.hero.actions),
    homePageContent.pricing.plans.free.action,
    homePageContent.privacy.action,
    homePageContent.footer.backToTop,
  ];

  for (const { href } of links) {
    if (href === "/" || href === "/qa" || href === "/signals") continue;

    const fragment = href.startsWith("/#") ? href.slice(2) : href.startsWith("#") ? href.slice(1) : null;
    assert.ok(fragment && homeSections.has(fragment), "Unknown navigation destination: " + href);
  }

  assert.equal(homePageContent.navbar.links.find(({ label }) => label === "Q&A")?.href, "/qa");
  assert.equal(homePageContent.navbar.links.find(({ label }) => label === "Signals")?.href, "/signals");
  assert.equal(homePageContent.hero.actions.secondary.href, "/signals");
  assert.equal(homePageContent.pricing.plans.free.action.href, "/qa");
  assert.equal(homePageContent.privacy.action.href, "/qa");
});

test("Q&A questions keep stable unique IDs for page anchors and agent use", () => {
  assert.ok(qaContent.items.length > 0);
  assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
  for (const item of qaContent.items) {
    assert.ok(item.question.trim());
    assert.ok(item.answer.trim());
    assert.match(item.id, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  }
});
