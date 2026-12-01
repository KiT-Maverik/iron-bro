import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { test } from "node:test";

import * as tools from "./index";
import { IRON_BRO_SERVER_INSTRUCTIONS } from "./serverInstructions";

test("barrel exposes exactly the four MCP tool registrations", () => {
  assert.deepEqual(Object.keys(tools).sort(), [
    "registerAddSignal", "registerGetSignals", "registerGetSignalsPremium", "registerReport",
  ]);
});

test("server instructions explain contextual signals, consent and contribution", () => {
  const instructions = IRON_BRO_SERVER_INSTRUCTIONS;
  const markdown = readFileSync(join(process.cwd(), "mcp", "serverInstructions.md"), "utf8");
  assert.equal(instructions, markdown.trim());
  assert.match(markdown, /^# Iron Bro — MCP Server Instructions/m);
  assert.match(markdown, /^## REPORTING — WHY IT MATTERS/m);
  assert.match(markdown, /^## GROWING THE CATALOG/m);
  for (const fragment of [
    "AI-generated code",
    "NOT an absolute anti-pattern",
    "deliberate",
    "ONE DELIVERY -> ONE COMPLETED REPORT -> NEXT FREE DELIVERY",
    "Premium deliveries do not require reporting",
    "ask for informed consent",
    "privacy-withheld report",
    "EVERY issued signal",
    "checkStatus='withheld'",
    "company to 'withheld'",
    "skipped",
    "not-found",
    "REPORT_REQUIRED",
    "new, reusable",
    "add_signal",
    "LinkedIn",
    "AI-native engineer",
    "reporter=null",
    "supportingPublications",
    "moderated",
  ]) {
    assert.ok(instructions.includes(fragment), `Missing instructions: ${fragment}`);
  }
  assert.ok(instructions.length > 1800);
});
