// Measures the emoji load + search timings reported in the README. Run: node scripts/bench.mjs
import { performance } from "node:perf_hooks";

import { loadEmoji, lucideCollection } from "../packages/core/dist/index.js";

const now = () => performance.now();

// Cold load: dynamic-import the dataset + FlexSearch, parse, and build the index.
const t0 = now();
const src = await loadEmoji();
const t1 = now();

// Search latency: average over a spread of realistic queries.
const queries = [
  "frog",
  "party",
  "rocket",
  "money",
  "fire",
  "heart",
  "chart",
  "flag",
  "cat",
  "pizza",
  "smile",
  "star",
  "check",
  "clock",
  "music",
  "phone",
  "plane",
  "gift",
  "book",
  "moon",
];
const reps = 50;
const s0 = now();
let hits = 0;
for (let r = 0; r < reps; r++) for (const q of queries) hits += src.search(q).length;
const s1 = now();
const perSearch = (s1 - s0) / (reps * queries.length);

const iconCount = lucideCollection.sections.reduce((n, s) => n + s.items.length, 0);

console.log(
  JSON.stringify(
    {
      emojiIndexed: src.all.length,
      lucideIcons: iconCount,
      coldLoadMs: +(t1 - t0).toFixed(1),
      avgSearchMs: +perSearch.toFixed(3),
      avgResults: Math.round(hits / (reps * queries.length)),
    },
    null,
    2,
  ),
);
