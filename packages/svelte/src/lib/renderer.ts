import type { Component } from "svelte";

/**
 * Props every icon renderer receives. A renderer is just a Svelte component that turns a
 * `{ collection, name }` reference into a glyph — pass the Lucide renderer, the Iconify renderer,
 * or your own (e.g. a wrapper around unplugin-icons components).
 */
export type IconRendererProps = {
  collection: string;
  name: string;
  sizePx: number;
  class?: string;
  style?: string;
};

/** A Svelte component that renders a named icon. */
export type IconRenderer = Component<IconRendererProps>;

/**
 * Props every emoji renderer receives — the `IconRenderer` seam, for emoji.
 *
 * The default (`TextEmojiRenderer`) draws the character as text, which means the operating system
 * picks the artwork: Apple Color Emoji on macOS / iOS, Noto on Android, Segoe on Windows. Pass a
 * renderer to pin one style everywhere instead — e.g. `IconifyEmojiRenderer` from the `/iconify`
 * subpath draws Twemoji SVGs. `style` carries the font sizing the display model computed (useful
 * for the text path); `sizePx` is the glyph's pixel size (useful for the image path, where there's
 * no em box to size against).
 */
export type EmojiRendererProps = {
  emoji: string;
  sizePx: number;
  class?: string;
  style?: string;
};

/** A Svelte component that renders a chosen emoji. */
export type EmojiRenderer = Component<EmojiRendererProps>;
