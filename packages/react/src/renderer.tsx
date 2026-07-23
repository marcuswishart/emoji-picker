import type { CSSProperties, ReactNode } from "react";

/**
 * Turns a `{ collection, name }` icon reference into a rendered glyph. This is the seam that makes
 * the picker icon-library-agnostic: pass the Lucide renderer, the Iconify renderer, or your own
 * (e.g. a map of unplugin-icons components). `opts.style` already carries the colour + any sizing
 * the display model computed; `sizePx` is the glyph's pixel size.
 */
export type IconRenderer = (
  icon: { collection: string; name: string },
  opts: { sizePx: number; className?: string; style?: CSSProperties },
) => ReactNode;

/**
 * Route to a different renderer per collection id, with an optional fallback — e.g.
 * `byCollection({ lucide: lucideRenderer }, iconifyRenderer)` renders Lucide icons from the
 * tree-shaken package and everything else through Iconify.
 */
export function byCollection(
  map: Record<string, IconRenderer>,
  fallback?: IconRenderer,
): IconRenderer {
  return (icon, opts) => (map[icon.collection] ?? fallback)?.(icon, opts) ?? null;
}

/**
 * Turns a chosen emoji *character* into a rendered glyph — the `renderIcon` seam, for emoji.
 *
 * The default ({@link textEmojiRenderer}) draws the character as text, which means the operating
 * system picks the artwork: Apple Color Emoji on macOS / iOS, Noto on Android, Segoe on Windows.
 * Pass a renderer to pin one style everywhere instead — e.g. `iconifyEmojiRenderer()` from the
 * `/iconify` subpath draws Twemoji SVGs. `opts.style` carries the font sizing the display model
 * computed (useful for the text path); `sizePx` is the glyph's pixel size (useful for the image
 * path, where there's no em box to size against).
 */
export type EmojiRenderer = (
  emoji: string,
  opts: { sizePx: number; className?: string; style?: CSSProperties },
) => ReactNode;

/** The default emoji renderer: the character as text, rendered in the platform's emoji font. */
export const textEmojiRenderer: EmojiRenderer = (emoji, { className, style }) => (
  <span className={className} style={style}>
    {emoji}
  </span>
);
