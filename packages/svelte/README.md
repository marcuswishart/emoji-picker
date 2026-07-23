# @marcuswishart/emoji-picker-svelte

Svelte 5 adapter for [emoji-picker](https://github.com/marcuswishart/emoji-picker) — pick a named
icon from any icon set, an emoji, or an uploaded SVG, with a deterministic coloured-letter fallback.

```sh
npm install @marcuswishart/emoji-picker-svelte
npm install emojibase-data flexsearch   # optional — only for the Emoji tab
```

```svelte
<script lang="ts">
  import { IconPicker, type IconColor, type IconValue } from '@marcuswishart/emoji-picker-svelte';
  import '@marcuswishart/emoji-picker-svelte/styles.css';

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

## Exports

- `IconPicker` — the full picker (Icon / Emoji / Custom tabs, colour swatches, uploads).
- `IconDisplay` — render-only glyph for a stored value, with `chip` and `stamp` variants.
- `EmojiPicker` — the standalone Emoji tab.
- `LucideRenderer` — the default icon renderer; `IconifyRenderer` lives on the `/iconify` subpath
  so `@iconify/svelte` stays an optional peer.
- The core essentials (`lucideCollection`, `defineCollection`, `iconifyCollection`, `iconPatch`,
  `ICON_COLORS`, and the types) are re-exported, so one import usually suffices.

Icons are library-agnostic: the stored value is `{ collection, name }`, and a renderer — any Svelte
component taking `{ collection, name, sizePx, class, style }` — turns it into a glyph. Lucide ships
built in; `IconifyRenderer` covers 200k+ icons on demand.

```svelte
<script lang="ts">
  import { IconPicker, iconifyCollection, lucideCollection } from '@marcuswishart/emoji-picker-svelte';
  import { IconifyRenderer } from '@marcuswishart/emoji-picker-svelte/iconify';

  const remix = iconifyCollection('ri', 'Remix', [
    { label: 'Common', items: ['home-5-line', 'rocket-line'].map((name) => ({ name })) },
  ]);
</script>

<IconPicker collections={[lucideCollection, remix]} renderIcon={IconifyRenderer} {...rest} />
```

The package ships Svelte source (resolved via the `svelte` export condition), so your bundler
compiles it against your Svelte version.

Full documentation — props table, uploads, theming, dark mode:
**https://github.com/marcuswishart/emoji-picker**

MIT © Marcus Wishart
