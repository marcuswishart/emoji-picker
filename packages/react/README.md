# @marcuswishart/emoji-picker-react

React adapter for [emoji-picker](https://github.com/marcuswishart/emoji-picker) — pick a named icon
from any icon set, an emoji, or an uploaded SVG, with a deterministic coloured-letter fallback.

```sh
npm install @marcuswishart/emoji-picker-react
npm install emojibase-data flexsearch   # optional — only for the Emoji tab
```

```tsx
import { IconPicker, type IconColor, type IconValue } from '@marcuswishart/emoji-picker-react';
import '@marcuswishart/emoji-picker-react/styles.css';
import { useState } from 'react';

export function Example() {
  const [value, setValue] = useState<IconValue>({ kind: 'icon', collection: 'lucide', name: 'rocket' });
  const [color, setColor] = useState<IconColor>('violet');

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

## Exports

- `IconPicker` — the full picker (Icon / Emoji / Custom tabs, colour swatches, uploads).
- `IconDisplay` — render-only glyph for a stored value, with `chip` and `stamp` variants.
- `EmojiPicker` — the standalone Emoji tab.
- `lucideRenderer`, `byCollection` — icon renderers; `iconifyRenderer` lives on the `/iconify`
  subpath so `@iconify/react` stays an optional peer.
- The core essentials (`lucideCollection`, `defineCollection`, `iconifyCollection`, `iconPatch`,
  `ICON_COLORS`, and the types) are re-exported, so one import usually suffices.

Icons are library-agnostic: the stored value is `{ collection, name }`, and a renderer turns it into
a glyph. Lucide ships built in; `iconifyRenderer` covers 200k+ icons on demand.

```tsx
import { byCollection, iconifyCollection, lucideCollection, lucideRenderer } from '@marcuswishart/emoji-picker-react';
import { iconifyRenderer } from '@marcuswishart/emoji-picker-react/iconify';

const remix = iconifyCollection('ri', 'Remix', [
  { label: 'Common', items: ['home-5-line', 'rocket-line'].map((name) => ({ name })) },
]);

<IconPicker
  collections={[lucideCollection, remix]}
  renderIcon={byCollection({ lucide: lucideRenderer }, iconifyRenderer)}
  {...rest}
/>;
```

Full documentation — props table, uploads, theming, dark mode:
**https://github.com/marcuswishart/emoji-picker**

MIT © Marcus Wishart
