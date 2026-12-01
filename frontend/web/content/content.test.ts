import assert from "node:assert/strict";
import test from "node:test";

import { homePageContent } from "./home.content";
import { qaContent } from "./qa.content";

test("homepage and Q&A share one canonical data object", () => {
  assert.equal(homePageContent.faq, qaContent);
  assert.equal(homePageContent.seo.openGraph.title, "Iron Bro Signals");
  assert.deepEqual(
    JSON.parse(JSON.stringify(homePageContent)),
    homePageContent,
    "agent-facing consumers must be able to serialize the content without JSX or functions",
  );
});

test("navigation, calls to action and Q&A point to existing sections", () => {
  const destinations = new Set([
    homePageContent.hero.id,
    homePageContent.philosophy.id,
    homePageContent.workflow.id,
    homePageContent.agentNative.id,
    homePageContent.pricing.id,
    qaContent.id,
  ]);

  const links = [
    homePageContent.navbar.brand,
    ...homePageContent.navbar.links,
    ...Object.values(homePageContent.hero.actions),
    homePageContent.pricing.plans.free.action,
    homePageContent.privacy.action,
    homePageContent.footer.backToTop,
  ];

  for (const link of links) {
    assert.ok(link.href.startsWith("#"));
    assert.ok(destinations.has(link.href.slice(1)), "Broken section anchor: " + link.href);
  }
});

test("Q&A items keep stable and unique IDs for reuse across surfaces", () => {
  assert.ok(qaContent.items.length > 0);
  assert.equal(new Set(qaContent.items.map((item) => item.id)).size, qaContent.items.length);
  for (const item of qaContent.items) {
    assert.ok(item.question.trim());
    assert.ok(item.answer.trim());
  }
});
