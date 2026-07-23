import { loadEmoji, loadedEmoji } from "@marcuswishart/emoji-picker-core";
import { Icon, iconLoaded, loadIcon } from "@iconify/react";
import { useEffect, useState, type CSSProperties } from "react";

import { textEmojiRenderer, type EmojiRenderer, type IconRenderer } from "./renderer.js";

/**
 * Renders icons through Iconify (`@iconify/react`) — a single renderer that covers *every* Iconify
 * set: Lucide (`lucide`), Remix (`ri`), Material Design (`mdi`), Phosphor (`ph`), and 200k+ more.
 * The icon reference maps to Iconify's `${collection}:${name}` id (e.g. `ri:home-line`).
 *
 * Import from the `/iconify` subpath so `@iconify/react` stays an optional peer:
 *   import { iconifyRenderer } from '@marcuswishart/emoji-picker-react/iconify';
 */
export const iconifyRenderer: IconRenderer = (
  { collection, name },
  { sizePx, className, style },
) => (
  <Icon
    icon={`${collection}:${name}`}
    width={sizePx}
    height={sizePx}
    className={className}
    style={style}
    aria-hidden
  />
);

// Best-effort synchronous answer: the dataset is already loaded *and* the icon is already
// available. Anything less resolves asynchronously below.
function peekIcon(emoji: string, collection: string): string | null {
  const name = loadedEmoji()?.iconName(emoji);
  if (!name) return null;
  const id = `${collection}:${name}`;
  return iconLoaded(id) ? id : null;
}

/**
 * Resolve an emoji to an Iconify icon id, or null to leave it as text.
 *
 * Two things can go missing, and both have to be checked before we commit to `<Icon>` — it draws an
 * *empty span* for an icon it can't find, which is a far worse failure than the wrong emoji font.
 * The dataset that maps glyph → name loads lazily; and an emoji set always trails Unicode, so a
 * recent emoji (`🫩`) has a perfectly good name that `twemoji` simply doesn't ship. `loadIcon`
 * settles both for bundled sets (`addCollection`) and for ones fetched from the Iconify API.
 */
function useEmojiIcon(emoji: string, collection: string): string | null {
  const [id, setId] = useState(() => peekIcon(emoji, collection));

  useEffect(() => {
    const sync = peekIcon(emoji, collection);
    setId(sync);
    if (sync) return;

    let alive = true;
    void (async () => {
      try {
        const name = (loadedEmoji() ?? (await loadEmoji())).iconName(emoji);
        if (!alive || !name) return;
        const next = `${collection}:${name}`;
        await loadIcon(next);
        if (alive) setId(next);
      } catch {
        // Dataset failed to load, or the set has no icon for this emoji — keep the text glyph.
      }
    })();
    return () => {
      alive = false;
    };
  }, [emoji, collection]);

  return id;
}

function IconifyEmoji({
  emoji,
  collection,
  sizePx,
  className,
  style,
}: {
  emoji: string;
  collection: string;
  sizePx: number;
  className?: string;
  style?: CSSProperties;
}) {
  const id = useEmojiIcon(emoji, collection);
  // Still resolving, or the set has nothing for this glyph — the character is always renderable.
  if (!id) return textEmojiRenderer(emoji, { sizePx, className, style });
  return (
    <Icon
      icon={id}
      width={sizePx}
      height={sizePx}
      className={className}
      style={style}
      role="img"
      aria-label={emoji}
    />
  );
}

/**
 * Draws emoji as icons from an Iconify emoji set instead of as text, so the artwork is identical on
 * every platform — no more Apple Color Emoji on the designer's Mac and Segoe on the user's Windows
 * box (and no glyphs overshooting their em box, which is what the text path does on Apple).
 *
 * Pass it to `IconPicker` / `IconDisplay` as `renderEmoji`, and install the set alongside
 * `@iconify/react` — e.g. `@iconify-json/twemoji`, or let Iconify's API fetch it at runtime:
 *
 *   import { iconifyEmojiRenderer } from '@marcuswishart/emoji-picker-react/iconify';
 *   <IconPicker … renderEmoji={iconifyEmojiRenderer()} />
 *
 * `collection` is any Iconify emoji set whose names follow the Unicode/CLDR convention — `twemoji`
 * (the default) and `openmoji` both resolve every emoji this package lists. Any emoji the set turns
 * out not to have (a set that names things differently, or one that trails Unicode) stays a text
 * glyph rather than becoming an empty box.
 */
export function iconifyEmojiRenderer(collection = "twemoji"): EmojiRenderer {
  return (emoji, { sizePx, className, style }) => (
    <IconifyEmoji
      key={emoji}
      emoji={emoji}
      collection={collection}
      sizePx={sizePx}
      className={className}
      style={style}
    />
  );
}
