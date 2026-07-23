import { type EmojiRenderer, type IconRenderer } from "./renderer.js";
/**
 * Renders icons through Iconify (`@iconify/react`) — a single renderer that covers *every* Iconify
 * set: Lucide (`lucide`), Remix (`ri`), Material Design (`mdi`), Phosphor (`ph`), and 200k+ more.
 * The icon reference maps to Iconify's `${collection}:${name}` id (e.g. `ri:home-line`).
 *
 * Import from the `/iconify` subpath so `@iconify/react` stays an optional peer:
 *   import { iconifyRenderer } from '@marcuswishart/emoji-picker-react/iconify';
 */
export declare const iconifyRenderer: IconRenderer;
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
export declare function iconifyEmojiRenderer(collection?: string): EmojiRenderer;