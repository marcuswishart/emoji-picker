import type { IconColor, IconKind } from "./types.js";
export type IconDisplayInput = {
    kind: IconKind | null | undefined;
    /** For `kind: 'icon'` — the collection id and set-local name (e.g. `lucide` / `folder-open`). */
    iconCollection?: string | null;
    iconName?: string | null;
    emoji?: string | null;
    /** URL for an uploaded SVG / raster icon. */
    svgUrl?: string | null;
    /** Fallback tint + the colour behind a letter when there's no icon. */
    color?: IconColor | null;
    /** Text to derive the fallback letter from (entity name). */
    name?: string;
    /** Stable id for the fallback letter's colour (prefer an entity id so it survives renames). */
    colorKey?: string | null;
    /** Pixel size of the glyph box. */
    size?: number;
    /**
     * Draw a filled, avatar-style chip behind the glyph (for use where a bare glyph would vanish
     * against a coloured surface). Emoji / SVG / letter take the key-derived soft background the
     * letter uses; a named icon takes the entity's *chosen* colour, drawn dark-on-soft.
     */
    chip?: boolean;
    /**
     * "Stamp" the glyph straight onto a surface that's already the entity's colour — no chip /
     * background tile. The letter fallback is drawn foreground-only (the surface supplies the bg).
     */
    stamp?: boolean;
};
/** A map of kebab-case CSS declarations. Serialise with {@link styleToString} / {@link styleToReact}. */
export type StyleRec = Record<string, string>;
/** The optional filled box drawn around a glyph (chip mode, or the letter tile). */
export type DisplayBox = {
    sizePx: number;
    style: StyleRec;
};
export type IconDisplayModel = {
    variant: "icon";
    collection: string;
    name: string;
    sizePx: number;
    style: StyleRec;
    className: string;
    box: DisplayBox | null;
} | {
    variant: "emoji";
    emoji: string;
    sizePx: number;
    style: StyleRec;
    box: DisplayBox | null;
} | {
    variant: "svg";
    url: string;
    style: StyleRec;
    box: DisplayBox | null;
} | {
    variant: "letter";
    letter: string;
    style: StyleRec;
    box: DisplayBox | null;
};
/**
 * Resolve a selection into a render descriptor. Never throws; an absent icon falls back to the
 * coloured-letter variant, matching the picker's own default glyph.
 */
export declare function iconDisplayModel(input: IconDisplayInput): IconDisplayModel;
/** Serialise a {@link StyleRec} to a `style=""` string (Svelte / Vue / Solid / vanilla). */
export declare function styleToString(rec: StyleRec): string;
/** Serialise a {@link StyleRec} to a React `style={}` object (camelCased keys, custom props kept). */
export declare function styleToReact(rec: StyleRec): Record<string, string>;