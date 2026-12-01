// boost-x-daily-20261201-0600 — entrypoint.
// Copies POSTS.json (the 1-4 X post addresses for this entry) into /output
// so the grader can read the entry's post list. No network, no secrets.
import { copyFileSync, mkdirSync, readdirSync, readFileSync, rmSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const outDir = "/output";

// Validate the post list before copying it: an object with a "posts" array
// of 0-4 https://x.com/<handle>/status/<id> addresses, all from one account.
const list = JSON.parse(readFileSync(join(here, "POSTS.json"), "utf8"));
if (!list || !Array.isArray(list.posts) || list.posts.length > 4) {
  throw new Error("POSTS.json must hold {\"posts\": [...]} with at most 4 addresses");
}
for (const address of list.posts) {
  if (typeof address !== "string" || !/^https:\/\/x\.com\/[^/]+\/status\/\d+$/.test(address)) {
    throw new Error(`POSTS.json holds a bad address: ${address}`);
  }
}

// /output is a mount point on the grader: create it, clear only its
// contents (never the directory itself), then copy our post list in.
mkdirSync(outDir, { recursive: true });
for (const entry of readdirSync(outDir)) {
  rmSync(join(outDir, entry), { recursive: true, force: true });
}
copyFileSync(join(here, "POSTS.json"), join(outDir, "POSTS.json"));
console.log(`boost-x-daily-20261201-0600: ${list.posts.length} post(s) copied to /output/POSTS.json`);
