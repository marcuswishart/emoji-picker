# @marcuswishart/emoji-picker-react

React adapter for [emoji-picker](https://github.com/marcuswishart/emoji-picker) — pick a named icon
from any icon set, an emoji, or an uploaded SVG, with a deterministic coloured-letter fallback.

```sh
npm install @marcuswishart/emoji-picker-react
npm install emojibase-data flexsearch   # optional — only for the Emoji tab
```

Installing straight from git? Use the release **tag**, which carries prebuilt output and a
package.json at its root (a git dep can't point at a subdirectory, and build-on-install doesn't run
for git deps):

```sh
bun add @marcuswishart/emoji-picker-react@github:marcuswishart/emoji-picker#react-v0.1.0
```

```tsx
import { IconPicker, type IconColor, type IconValue } from "@marcuswishart/emoji-picker-react";
import "@marcuswishart/emoji-picker-react/styles.css";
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

## Exports

- `IconPicker` — the full picker (Icon / Emoji / Custom tabs, colour swatches, uploads).
- `IconDisplay` — render-only glyph for a stored value, with `chip` and `stamp` variants.
- `EmojiPicker` — the standalone Emoji tab.
- `lucideRenderer`, `byCollection` — icon renderers; `iconifyRenderer` lives on the `/iconify`
  subpath so `@iconify/react` stays an optional peer.
- `textEmojiRenderer` — the default emoji renderer; `iconifyEmojiRenderer` is on `/iconify`.
- The core essentials (`lucideCollection`, `defineCollection`, `iconifyCollection`, `iconPatch`,
  `emojiIconName`, `ICON_COLORS`, and the types) are re-exported, so one import usually suffices —
  and the `/core` subpath re-exports the rest of the core for anything not covered.

Icons are library-agnostic: the stored value is `{ collection, name }`, and a renderer turns it into
a glyph. Lucide ships built in; `iconifyRenderer` covers 200k+ icons on demand.

```tsx
import {
  byCollection,
  iconifyCollection,
  lucideCollection,
  lucideRenderer,
} from "@marcuswishart/emoji-picker-react";
import { iconifyRenderer } from "@marcuswishart/emoji-picker-react/iconify";

const remix = iconifyCollection("ri", "Remix", [
  { label: "Common", items: ["home-5-line", "rocket-line"].map((name) => ({ name })) },
]);

<IconPicker
  collections={[lucideCollection, remix]}
  renderIcon={byCollection({ lucide: lucideRenderer }, iconifyRenderer)}
  {...rest}
/>;
```

## Emoji artwork

Emoji render as **native text** by default — the operating system picks the artwork (Apple Color
Emoji on macOS, Segoe on Windows, Noto on Android), which is what most apps want and costs nothing.
Nothing below is required.

If you'd rather pin one style everywhere, `renderEmoji` is the seam. It applies to the trigger, the
preview _and_ the Emoji tab's grid:

```tsx
import { iconifyEmojiRenderer } from "@marcuswishart/emoji-picker-react/iconify";

const twemoji = iconifyEmojiRenderer(); // or iconifyEmojiRenderer('openmoji')

<IconPicker renderEmoji={twemoji} {...rest} />;
```

The stored value is still the portable emoji **character** — nothing about your data changes. Any
emoji the icon set turns out not to have stays a text glyph rather than becoming an empty box.

Install `@iconify/react` alongside it; bundle `@iconify-json/twemoji` and `addCollection` it to
avoid runtime fetches from the Iconify API.

Mixing the two is fine — `textEmojiRenderer` is exported, so you can pass it explicitly to keep a
particular `IconDisplay` on the native font while the rest of the app uses Twemoji.

Full documentation — props table, uploads, theming, dark mode:
**https://github.com/marcuswishart/emoji-picker**

MIT © Marcus Wishart
