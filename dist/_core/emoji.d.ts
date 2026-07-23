export type EmojiEntry = {
    emoji: string;
    label: string;
    group: number;
};
export declare const EMOJI_GROUPS: {
    id: number;
    label: string;
}[];
export type EmojiSource = {
    /** Every selectable emoji, in dataset order. */
    all: EmojiEntry[];
    /** Emoji grouped into the display categories above, in `EMOJI_GROUPS` order. */
    byGroup: {
        id: number;
        label: string;
        items: EmojiEntry[];
    }[];
    /** Keyword search across label + tags + shortcodes; empty query → []. */
    search: (q: string) => EmojiEntry[];
    /**
     * Glyph → icon name for Iconify's emoji sets (`twemoji`, `openmoji`, …), or null for a glyph the
     * dataset doesn't know. See {@link emojiIconName}.
     */
    iconName: (emoji: string) => string | null;
};
/**
 * Turn an emoji's CLDR label into the icon name Iconify's emoji sets use.
 *
 * Iconify names emoji icons semantically (`twemoji:sailboat`), not by codepoint, so a picker that
 * stores the *character* needs this bridge to render one as an icon. The rule is the kebab-case of
 * the Unicode/CLDR name, which is exactly what `emojibase`'s `label` holds: apostrophes and full
 * stops are dropped rather than split on (`woman’s clothes` → `womans-clothes`, `U.S.` → `us`),
 * `&` becomes `and`, and accents are folded (`Côte d’Ivoire` → `cote-divoire`).
 *
 * Verified by sweeping the whole dataset against `@iconify-json/twemoji` 1.2.5 and `openmoji`:
 * every emoji this package lists resolves to a real icon in both (1,914 of 1,914 on emojibase 17).
 * Sets that name things their own way, or that trail Unicode, will have gaps — which is why the
 * renderers check the icon actually exists before drawing it rather than trusting this mapping.
 */
export declare function emojiIconName(label: string): string;
/**
 * Load (and cache) the emoji dataset + search index. The first call dynamically imports
 * `emojibase-data` and `flexsearch`; subsequent calls resolve instantly from cache.
 */
export declare function loadEmoji(): Promise<EmojiSource>;
/**
 * The dataset if {@link loadEmoji} has already resolved, else null — a synchronous peek for render
 * paths (an emoji renderer can't await), which then kick off `loadEmoji()` and re-render.
 */
export declare function loadedEmoji(): EmojiSource | null;