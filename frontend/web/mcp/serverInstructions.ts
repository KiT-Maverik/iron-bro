import "server-only";
import { readFileSync } from "node:fs";
import { join } from "node:path";

/**
 * Load the author-maintained Markdown once, on the Node.js server.
 * This file is intentionally NOT imported into client components.
 *
 * next.config.ts traces the Markdown asset for the /api/mcp function so it
 * remains available in deployed serverless builds.
 */
export const IRON_BRO_SERVER_INSTRUCTIONS = readFileSync(
  join(process.cwd(), "mcp", "serverInstructions.md"),
  "utf8",
).trim();
