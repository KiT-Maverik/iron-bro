import assert from "node:assert/strict";
import { test } from "node:test";

import { handleGetSignalsPremium } from "./getSignalsPremium";

test("premium tool fails closed instead of claiming subscription or issuing signals", async () => {
  const response = await handleGetSignalsPremium({ category: "ci" });
  assert.equal(response.isError, true);
  assert.match(response.content[0].text, /SERVICE_NOT_CONFIGURED: get_signals_premium/);
});
