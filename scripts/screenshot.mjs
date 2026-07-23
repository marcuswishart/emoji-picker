// Captures the README screenshots from the running React demo (bun run --cwd examples/react preview).
// Usage: node scripts/screenshot.mjs [baseUrl]
import { mkdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

import { chromium } from "playwright";

const base = process.argv[2] ?? "http://localhost:4173";
const outDir = join(dirname(fileURLToPath(import.meta.url)), "..", "docs");
mkdirSync(outDir, { recursive: true });

const shot = (page, name, opts = {}) => page.screenshot({ path: join(outDir, name), ...opts });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1040, height: 860 },
  deviceScaleFactor: 2,
});

async function openFirstPicker() {
  await page.getByRole("button", { name: "Change icon" }).first().click();
  await page.getByPlaceholder("Search icons…").waitFor({ state: "visible" });
}
async function closePicker() {
  await page.keyboard.press("Escape");
  await sleep(150);
}

await page.goto(base, { waitUntil: "networkidle" });
await sleep(400);

// 1. Hero — full demo page, light.
await shot(page, "hero.png");

// 1b. Display gallery card (chip / emoji / letter fallback) — cropped to the card.
await page
  .locator("section", { hasText: "Renders anywhere" })
  .screenshot({ path: join(outDir, "gallery.png") });

// 2. Picker open on the Icon tab (light).
await openFirstPicker();
await sleep(250);
await shot(page, "picker-icon.png");

// 3. Emoji tab.
await page.getByRole("tab", { name: /emoji/i }).click();
await page.getByPlaceholder("Search emoji…").waitFor({ state: "visible" });
await sleep(700); // let the dataset load
await shot(page, "picker-emoji.png");

// 4. Custom tab.
await page.getByRole("tab", { name: /custom/i }).click();
await sleep(200);
await shot(page, "picker-custom.png");
await closePicker();

// 5. Dark mode — full page.
await page.getByRole("button", { name: "Dark" }).click();
await sleep(300);
await shot(page, "hero-dark.png");

// 6. Picker open, dark.
await openFirstPicker();
await sleep(250);
await shot(page, "picker-dark.png");
await closePicker();

// 7. Multi-set picker (Lucide + Remix) — open, dark, showing the collection switcher.
await page.getByRole("button", { name: "Change icon" }).nth(1).click();
await page.getByPlaceholder("Search icons…").waitFor({ state: "visible" });
await page.getByLabel("Icon set").selectOption("ri"); // switch to the Remix (Iconify) set
await sleep(900); // let Iconify fetch the icons
await shot(page, "picker-multiset.png");
await closePicker();

await browser.close();
console.log("Screenshots written to", outDir);
