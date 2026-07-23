import type { IconColor } from "./types.js";
export type IconClassTone = {
    bar: string;
    text: string;
};
/** `bar` is the solid swatch fill; `text` the readable label colour for a Lucide glyph. */
export declare const ICON_CLASS_TONES: Record<IconColor, IconClassTone>;
export declare function iconTone(color: IconColor | null | undefined): IconClassTone;
export type ColorTone = {
    bg: string;
    fg: string;
};
export declare function tagTone(color: IconColor | null | undefined): ColorTone;
/**
 * Soft oklch {bg, fg} for a coloured-letter fallback, keyed by a stable identifier. Returns a
 * light same-hue background plus a readable same-hue foreground for the initial.
 */
export declare function letterColor(key: string | null | undefined): ColorTone;