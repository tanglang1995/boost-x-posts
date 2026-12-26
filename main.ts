// Copy POSTS.json from the repository root to /output, after validating it.
import { mkdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const src = join(here, "POSTS.json");
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Validate before copying: POSTS.json must hold a non-empty posts array of URLs.
const raw = readFileSync(src, "utf8");
let data;
try {
  data = JSON.parse(raw);
} catch (err) {
  throw new Error(`POSTS.json: invalid JSON (${err.message})`);
}
if (!Array.isArray(data.posts) || data.posts.length === 0) {
  throw new Error("POSTS.json: expected a non-empty \"posts\" array");
}
for (const post of data.posts) {
  if (typeof post !== "string" || !/^https:\/\//.test(post)) {
    throw new Error(`POSTS.json: post entry is not an https URL: ${post}`);
  }
}

mkdirSync(outDir, { recursive: true });
// Atomic write: a reader never sees a half-written POSTS.json.
const tmp = join(outDir, ".POSTS.json.tmp");
writeFileSync(tmp, raw);
renameSync(tmp, join(outDir, "POSTS.json"));
console.log(`POSTS.json (${data.posts.length} posts) copied to`, outDir);
