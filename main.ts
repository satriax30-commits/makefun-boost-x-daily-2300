// Boost-posts entry for make.fun's "Boost make.fun's newest posts on X"
// (boost-x-daily-20261129-2300, Node 22, standard library only).
//
// The entry is the X posts themselves: up to four quote posts from one
// public account (@rajangewe__), each answering a different @makefunai post
// from the bounty pool (pool = @makefunai posts from floor post
// 2126921423385944263 onward). Every post carries the play code
// makefun-applause-toucan-newt and a mention of make.fun.
//
// The program reads POSTS.json from the repository root, checks that it
// names 1 to 4 posts and that each address is an X status URL, then writes
// a byte-identical copy to the output directory, where the gate reads it.
// Nothing this program writes is scored — the house reads each post on X
// itself, through FxTwitter, and scores reposts, quotes and likes.
//
// Local run (mirrors the grader):
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

const SOURCE = join(BOT_DIR, 'POSTS.json');
const TARGET = join(OUTPUT_DIR, 'POSTS.json');

// An X status address, as the gate reads it: x.com or twitter.com (with or
// without www./mobile.), /<handle>/status/<digits> or /i/web/status/<digits>.
const STATUS_URL =
  /^https:\/\/(www\.|mobile\.)?(x\.com|twitter\.com)\/([^/]+\/)?(i\/web\/)?status\/\d+(\?.*)?$/;

function fail(message: string): never {
  console.error(`POSTS.json rejected: ${message}`);
  process.exit(1);
}

mkdirSync(OUTPUT_DIR, { recursive: true });

let raw: string;
try {
  raw = readFileSync(SOURCE, 'utf8');
} catch (err) {
  fail(`could not read ${SOURCE}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw);
} catch (err) {
  fail(`not valid JSON: ${(err as Error).message}`);
}

const posts = (parsed as { posts?: unknown }).posts;
if (!Array.isArray(posts)) {
  fail('top level must be an object with a "posts" array');
}
if (posts.length < 1 || posts.length > 4) {
  fail(`expected 1 to 4 posts, found ${posts.length}`);
}
for (const post of posts) {
  if (typeof post !== 'string' || !STATUS_URL.test(post)) {
    fail(`not an X status URL: ${JSON.stringify(post)}`);
  }
}
// The house reads a post named twice only once, so catch the slip here
// instead of handing the gate a list with a wasted slot.
if (new Set(posts).size !== posts.length) {
  fail('the list names the same post twice');
}

// Byte-for-byte copy: what the gate reads is exactly what the repo holds.
writeFileSync(TARGET, raw);
console.log(`copied ${posts.length} post(s) to ${TARGET}`);
