# emoji-picker

An emoji / icon / custom-SVG picker for **Svelte 5** and **React**, built on a framework-agnostic core.

One control, three tabs — pick a named icon from any icon set, an emoji from the full Unicode
dataset, or an uploaded SVG. Anything unset falls back to a deterministic coloured letter, so an
entity always has a glyph.

![The picker demo](docs/hero.png)

- **Icon-library-agnostic.** The core stores `{ collection, name }`; a _renderer_ turns that into a
  glyph. Lucide ships built in, Iconify covers 200k+ icons from an optional subpath, and a renderer
  is a one-liner, so unplugin-icons or your own sprite sheet work too.
- **Framework-agnostic core.** `@marcuswishart/emoji-picker-core` is pure TypeScript — value types,
  colour tones, emoji search and a headless display model. The Svelte and React packages are thin
  views over it; Vue / Solid / vanilla can consume the core directly.
- **Lazy emoji.** ~1 MB of emoji JSON is dynamically imported the first time the Emoji tab opens,
  never in your initial bundle.
- **Optional dependencies.** `emojibase-data`, `flexsearch` and the Iconify packages are all
  optional peers. Skip the emoji tab and you ship none of them.
- **Bring your own styling.** Tailwind v4 design tokens (the shadcn neutral palette) you can
  override, or a prebuilt stylesheet for non-Tailwind apps.

## Packages

| Package                                                 | Description                                                                                                                             |
| ------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| [`@marcuswishart/emoji-picker-core`](packages/core)     | Framework-agnostic core: value types, colour tones, emoji dataset + search, the pluggable collection model, the headless display model. |
| [`@marcuswishart/emoji-picker-react`](packages/react)   | React 18/19 adapter — `IconPicker`, `IconDisplay`, `EmojiPicker`.                                                                       |
| [`@marcuswishart/emoji-picker-svelte`](packages/svelte) | Svelte 5 adapter — the same three components, runes-based.                                                                              |

## Install

```sh
# React
npm install @marcuswishart/emoji-picker-react

# Svelte 5
npm install @marcuswishart/emoji-picker-svelte

# Optional — only needed for the Emoji tab
npm install emojibase-data flexsearch
```

### From git

A git dependency can't point at a subdirectory, and package managers don't build git deps on
install (bun blocks their postinstall scripts, and doesn't install their devDependencies either). So
the React adapter is published to a **release tag** that already carries built output, a package.json
at its root, and the core vendored in — `scripts/release-react.sh` assembles and pushes it.

```sh
bun add @marcuswishart/emoji-picker-react@github:marcuswishart/emoji-picker#react-v0.1.0
```

Install the **tag**, never the branch: bun pins the resolved commit SHA in `bun.lock`, and a
force-pushed branch can have its old SHA garbage-collected — which breaks
`bun install --frozen-lockfile` in CI months later, with a thoroughly confusing error.

`emojibase-data` supplies the emoji dataset; without it the Emoji tab shows a load error and the
Icon / Custom tabs carry on. `flexsearch` is purely an accelerator — when it's absent, search falls
back to a built-in substring matcher over the same keywords.

Then import the stylesheet once, at your app root:

```ts
import "@marcuswishart/emoji-picker-react/styles.css"; // or …-svelte/styles.css
```

Already on Tailwind v4? You have the utilities — you only need the design tokens. Import the same
file, or paste its `@theme` / `:root` / `.dark` blocks into your own CSS and add the package to your
content sources so its classes get generated:

```css
@source "../node_modules/@marcuswishart/emoji-picker-react/dist";
```

## Quick start

### React

```tsx
import { IconPicker, type IconColor, type IconValue } from "@marcuswishart/emoji-picker-react";
import { useState } from "react";

export function Example() {
  const [value, setValue] = useState<IconValue>({
    kind: "icon",
    collection: "lucide",
    name: "rocket",
  });
  const [color, setColor] = useState<IconColor>("violet");

  return (
    <IconPicker
      value={value}
      color={color}
      name="Growth Fund"
      colorKey="fund-1"
      onPick={setValue}
      onColor={setColor}
    />
  );
}
```

### Svelte 5

```svelte
<script lang="ts">
  import { IconPicker, type IconColor, type IconValue } from '@marcuswishart/emoji-picker-svelte';

  let value = $state<IconValue>({ kind: 'icon', collection: 'lucide', name: 'rocket' });
  let color = $state<IconColor>('violet');
</script>

<IconPicker
  {value}
  {color}
  name="Growth Fund"
  colorKey="fund-1"
  onpick={(v) => (value = v)}
  oncolor={(c) => (color = c)}
/>
```

> The two adapters share one prop surface. React uses camelCase callbacks (`onPick`, `onColor`,
> `onError`); Svelte uses lowercase event props (`onpick`, `oncolor`, `onerror`), per Svelte 5
> convention.

## The stored value

The picker emits a plain, storage-agnostic union — no classes, no framework types:

```ts
type IconValue =
  | { kind: "none" } // → coloured-letter fallback
  | { kind: "icon"; collection: string; name: string } // e.g. 'lucide' / 'folder-open'
  | { kind: "emoji"; emoji: string }
  | { kind: "svg"; key: string; mimeType: string; url: string };
```

`collection` is the set id and `name` the set-local kebab-case id — the same string Iconify uses
after its prefix. So one stored value renders through whichever icon library you wire up later.

Persisting to a row with flat columns? `iconPatch` normalises the union into always-present fields,
so switching kinds clears the previously-active one:

```ts
import { iconPatch } from "@marcuswishart/emoji-picker-core";

iconPatch({ kind: "emoji", emoji: "🚀" });
// { iconCollection: null, iconName: null, emoji: '🚀', key: null, mimeType: null }
```

## Tabs

| Icon                              | Emoji                               | Custom                                |
| --------------------------------- | ----------------------------------- | ------------------------------------- |
| ![Icon tab](docs/picker-icon.png) | ![Emoji tab](docs/picker-emoji.png) | ![Custom tab](docs/picker-custom.png) |

The **Icon** tab lists your collections with a search box and the 18-colour swatch row. The
**Emoji** tab lazy-loads the dataset and searches labels, tags and shortcodes — so `frog`, `croak`
and `party` all land somewhere sensible. Paste a glyph and it resolves to its entry (even one
outside the shipped dataset). The **Custom** tab appears only when you pass `assets` and/or
`onUpload`.

## Rendering a chosen value

`IconDisplay` is the render-only half — every branch of the union, plus the letter fallback:

![Display gallery](docs/gallery.png)

```tsx
<IconDisplay kind="icon" iconCollection="lucide" iconName="chart-line" color="violet" size={24} chip />
<IconDisplay kind="emoji" emoji="🚀" size={24} chip colorKey="acct-7" />
<IconDisplay kind={null} name="Alpha" colorKey="acct-9" size={24} chip />   // coloured letter
```

`chip` draws a filled avatar-style tile behind the glyph, for coloured surfaces where a bare glyph
would vanish. `stamp` does the opposite — it draws the glyph straight onto a surface that already
carries the entity colour.

The letter fallback's colour is derived from `colorKey`, so prefer a stable entity id over the
display name and the colour survives renames.

## Any icon set

The built-in `lucide` collection ships a curated ~134-icon set as tree-shaken `lucide-react` /
`@lucide/svelte` components. To go beyond it, add collections and route them to renderers:

![Multi-set picker](docs/picker-multiset.png)

```tsx
import {
  byCollection,
  iconifyCollection,
  lucideCollection,
  lucideRenderer,
} from "@marcuswishart/emoji-picker-react";
import { iconifyRenderer } from "@marcuswishart/emoji-picker-react/iconify";

// Iconify prefix + the icon names after it.
const remix = iconifyCollection("ri", "Remix", [
  {
    label: "Common",
    items: ["home-5-line", "user-3-line", "rocket-line"].map((name) => ({ name })),
  },
]);

// Lucide from the bundled components, everything else through Iconify.
const renderIcon = byCollection({ lucide: lucideRenderer }, iconifyRenderer);

<IconPicker collections={[lucideCollection, remix]} renderIcon={renderIcon} {...rest} />;
```

With more than one collection the picker shows a set switcher. The Iconify renderer alone covers
every Iconify set — including _all_ of Lucide, at no bundle cost, since icons are fetched on demand.

A renderer is just a function (React) or component (Svelte), so wiring up unplugin-icons or a
custom sprite sheet takes a few lines:

```tsx
const myRenderer: IconRenderer = ({ collection, name }, { sizePx, className, style }) => (
  <MySprite id={`${collection}/${name}`} width={sizePx} className={className} style={style} />
);
```

Custom collections don't have to be Iconify-backed — `defineCollection({ id, label, sections })`
takes any sectioned icon list, with an optional custom `search`.

## Emoji artwork

Emoji render as **native text** by default — the operating system picks the artwork (Apple Color
Emoji on macOS and iOS, Segoe on Windows, Noto on Android). That's the zero-config path and it stays
the default; nothing below is required.

The trade-off is that the same stored value looks different per platform, and Apple's glyphs
overshoot the em box, so they can spill out of a tight container. `renderEmoji` is the `renderIcon`
seam, for emoji — it pins one style everywhere, across the trigger, the preview _and_ the Emoji
tab's grid, so the whole picker agrees:

```tsx
import { iconifyEmojiRenderer } from "@marcuswishart/emoji-picker-react/iconify";

const twemoji = iconifyEmojiRenderer(); // or iconifyEmojiRenderer('openmoji')

<IconPicker renderEmoji={twemoji} {...rest} />;
```

```svelte
<script lang="ts">
  import { IconifyEmojiRenderer } from '@marcuswishart/emoji-picker-svelte/iconify';
</script>

<IconPicker renderEmoji={IconifyEmojiRenderer} {...rest} />
```

The stored value is still the portable emoji **character** — nothing about your data changes; only
the drawing does. Under the hood the core maps a glyph to an Iconify icon name via its CLDR label
(`⛵` → `twemoji:sailboat`), exposed as `emojiIconName` and `EmojiSource.iconName` if you need it
elsewhere. Any emoji the set turns out not to have — a set that trails Unicode, say — stays a text
glyph rather than becoming an empty box.

This needs `@iconify/react` / `@iconify/svelte`; bundle `@iconify-json/twemoji` and `addCollection`
it to avoid runtime fetches from the Iconify API. Note that build-time tools like unplugin-icons
_can't_ do this job: `~icons/twemoji/${name}` is resolved by static analysis, and a picker chooses
its emoji at runtime.

The two mix freely — `textEmojiRenderer` (React) / `TextEmojiRenderer` (Svelte) is exported, so an
individual `IconDisplay` can stay on the native font while the rest of the app uses Twemoji.

## Uploads

Pass `assets` to show a custom library, and `onUpload` to accept new files. The picker is
backend-agnostic: it hands you a `File` and expects the persisted icon back (auto-selected), or
`null` to store without selecting. Throwing rejects the upload and routes the message to `onError`.
Omit `onUpload` and the upload control disappears.

```tsx
async function onUpload(file: File): Promise<UploadedIcon> {
  const { key, url } = await uploadToMyStorage(file);
  return { id: key, name: file.name, mimeType: file.type, key, url };
}
```

## Dark mode

Every surface is themed through the tokens in `styles.css`. `dark:` utilities respond to a `.dark`
class on an ancestor (rather than `prefers-color-scheme`), so you keep control of the toggle.

|                                  |                                      |
| -------------------------------- | ------------------------------------ |
| ![Dark demo](docs/hero-dark.png) | ![Dark picker](docs/picker-dark.png) |

## `IconPicker` props

| Prop                  | Type                                            | Default                              | Description                                            |
| --------------------- | ----------------------------------------------- | ------------------------------------ | ------------------------------------------------------ |
| `value`               | `IconValue`                                     | —                                    | The current selection; drives the trigger and preview. |
| `color`               | `IconColor`                                     | —                                    | The chosen swatch colour.                              |
| `name`                | `string`                                        | `''`                                 | Text the fallback letter is derived from.              |
| `colorKey`            | `string \| null`                                | `null`                               | Stable id for the fallback letter's colour.            |
| `size`                | `number`                                        | `22`                                 | Glyph size, in px.                                     |
| `collections`         | `IconCollection[]`                              | `[lucideCollection]`                 | Icon sets shown under the Icon tab.                    |
| `renderIcon`          | `IconRenderer`                                  | Lucide renderer                      | Turns `{ collection, name }` into a glyph.             |
| `renderEmoji`         | `EmojiRenderer`                                 | Platform emoji font                  | Turns an emoji character into a glyph.                 |
| `assets`              | `UploadedIcon[]`                                | `[]`                                 | The custom-icon library shown under the Custom tab.    |
| `onUpload`            | `(file: File) => Promise<UploadedIcon \| null>` | —                                    | Upload handler. Omit to hide uploads.                  |
| `uploadAccept`        | `string`                                        | `image/svg+xml,image/png,image/webp` | `accept` for the file input.                           |
| `uploadLabel`         | `string`                                        | `'Upload SVG'`                       | Label on the upload control.                           |
| `disabled`            | `boolean`                                       | `false`                              | Disables the trigger.                                  |
| `onPick` / `onpick`   | `(value: IconValue) => void`                    | —                                    | Fired on selection.                                    |
| `onColor` / `oncolor` | `(color: IconColor) => void`                    | —                                    | Fired on swatch change.                                |
| `onError` / `onerror` | `(message: string) => void`                     | `console.error`                      | Upload error sink.                                     |

`IconDisplay` takes the same display fields (`kind`, `iconCollection`, `iconName`, `emoji`,
`svgUrl`, `color`, `name`, `colorKey`, `size`, `chip`, `stamp`) plus `renderIcon` and `renderEmoji`.
`EmojiPicker` is the standalone Emoji tab and takes `onSelect: (emoji: string) => void` plus
`renderEmoji`.

## Using the core directly

No Svelte or React? The core has everything except the views:

```ts
import { iconDisplayModel, styleToString, loadEmoji } from "@marcuswishart/emoji-picker-core";

// A headless render descriptor — a ~40-line switch is all a new adapter needs.
const m = iconDisplayModel({ kind: "emoji", emoji: "🚀", size: 24, chip: true });
// → { variant: 'emoji', emoji: '🚀', sizePx: 14.4, style: {…}, box: {…} }
styleToString(m.style); // 'font-size:14.4px;line-height:1'

// The emoji dataset + search, loaded and cached on first call.
const emoji = await loadEmoji();
emoji.search("frog"); // [{ emoji: '🐸', label: 'frog', group: 3 }, …]
emoji.byGroup; // grouped into the 9 display categories
emoji.iconName("🐸"); // 'frog' — the Iconify emoji-set name for this glyph
```

Also exported: `iconTone` / `tagTone` / `letterColor` (colour tones), `ICON_COLORS` (the 18-colour
palette), `EMOJI_GROUPS`, `emojiIconName` / `loadedEmoji`, `defineCollection` /
`iconifyCollection`, and the Lucide slug helpers (`slugOf`, `pascalOf`, `LUCIDE_SLUGS`).

The core is `"type": "module"` with fully-specified relative imports and a `type: 'json'` attribute
on the dataset import, so it loads under Node's ESM loader as well as any bundler — SSR included.

## Performance

From `node scripts/bench.mjs` (cold dataset load, then 1,000 searches across 20 realistic queries):

| Metric                      |          |
| --------------------------- | -------- |
| Emoji indexed               | 1,906    |
| Curated Lucide icons        | 134      |
| Cold load (dataset + index) | ~85 ms   |
| Average search              | ~0.03 ms |

The cold load happens once, on first open of the Emoji tab, off the initial bundle.

## Development

This is a [Bun](https://bun.sh) workspace monorepo.

```sh
bun install
bun run build         # build all three packages
bun run check         # tsc --noEmit + svelte-check
bun run lint          # oxlint
bun run format        # oxfmt
bun run dev:react     # the demo app in examples/react
```

Regenerate the curated Lucide set with `bun run scripts/gen-lucide.ts`. The README screenshots come
from the demo app — `bun run --cwd examples/react build && bun run --cwd examples/react preview`,
then `node scripts/screenshot.mjs`.

## Licence

MIT © Marcus Wishart
