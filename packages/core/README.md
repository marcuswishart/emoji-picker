# @marcuswishart/emoji-picker-core

The framework-agnostic core of [emoji-picker](https://github.com/marcuswishart/emoji-picker) — an
emoji / icon / custom-SVG picker for Svelte and React.

Pure TypeScript, no UI framework. Consume it directly from Vue, Solid, Angular or vanilla JS, or
use the [React](https://www.npmjs.com/package/@marcuswishart/emoji-picker-react) /
[Svelte](https://www.npmjs.com/package/@marcuswishart/emoji-picker-svelte) adapters.

```sh
npm install @marcuswishart/emoji-picker-core
```

## What's in it

- **Value types** — the `IconValue` union the picker emits, `IconColor`, and `iconPatch` for
  flattening a value into storage columns.
- **Colour tones** — an 18-colour palette (`ICON_COLORS`) plus `iconTone`, `tagTone` and
  `letterColor`, which derives a stable colour from an entity key.
- **Emoji dataset + search** — `loadEmoji()` lazily imports `emojibase-data` and (optionally)
  `flexsearch`, then searches labels, tags and shortcodes. Pasted glyphs resolve too.
- **Emoji → icon name** — `emojiIconName` / `EmojiSource.iconName` map a glyph to the name Iconify's
  emoji sets use (`⛵` → `sailboat`), so an adapter can draw emoji as Twemoji/OpenMoji SVGs instead
  of leaving the artwork to the OS font. Verified exhaustive against `twemoji` and `openmoji` —
  every emoji in the dataset resolves to a real icon in both.
- **Pluggable collections** — `defineCollection` / `iconifyCollection`, and the built-in
  `lucideCollection`. The core only knows icon _data_; rendering is the adapter's job.
- **Headless display model** — `iconDisplayModel(input)` returns a small render descriptor
  (variant, inline styles, fallback letter, optional chip box). A new framework adapter is a
  ~40-line switch over it, with `styleToString` / `styleToReact` to serialise the styles.

```ts
import { iconDisplayModel, loadEmoji, styleToString } from "@marcuswishart/emoji-picker-core";

const m = iconDisplayModel({ kind: "emoji", emoji: "🚀", size: 24, chip: true });
styleToString(m.style); // 'font-size:14.4px;line-height:1'

const emoji = await loadEmoji();
emoji.search("frog"); // [{ emoji: '🐸', label: 'frog', group: 3 }, …]
emoji.iconName("🐸"); // 'frog'
```

The emoji variant carries both: `style` for the native text path (the default — the OS emoji font
draws the character) and `sizePx` for an image path, where there's no em box to size against.

`emojibase-data` and `flexsearch` are optional peers, imported only when the emoji dataset is
actually used. The package is `"type": "module"` with fully-specified imports, so it loads under
Node's ESM loader as well as any bundler.

Full documentation: **https://github.com/marcuswishart/emoji-picker**

MIT © Marcus Wishart
