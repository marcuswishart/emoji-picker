// Emoji dataset + keyword search — framework-agnostic. Uses `emojibase-data` (current Unicode,
// maintained upstream) and searches over each emoji's *label, tags and shortcodes* — not just its
// id — so queries like "frog", "croak" or "party" surface the right glyph. The dataset (and, if
// present, the search index) is loaded lazily (dynamic import) the first time `loadEmoji` runs,
// keeping ~1 MB of emoji JSON out of the initial bundle.
//
// Both extra deps are optional peers, imported only when the emoji tab is actually used:
//   • `emojibase-data` — the emoji dataset itself. Required for the emoji tab to show anything.
//   • `flexsearch`     — OPTIONAL. When installed it powers fast prefix search. When absent we
//                        fall back to a built-in linear substring matcher, so search still works
//                        (just without FlexSearch's tokenisation) and the dep can be skipped.
// emojibase `group` ids → display category. Group 2 (component / skin-tone modifiers) is
// intentionally excluded: those aren't standalone, selectable emoji.
export const EMOJI_GROUPS = [
    { id: 0, label: "Smileys & Emotion" },
    { id: 1, label: "People & Body" },
    { id: 3, label: "Animals & Nature" },
    { id: 4, label: "Food & Drink" },
    { id: 5, label: "Travel & Places" },
    { id: 6, label: "Activities" },
    { id: 7, label: "Objects" },
    { id: 8, label: "Symbols" },
    { id: 9, label: "Flags" },
];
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
export function emojiIconName(label) {
    return label
        .toLowerCase()
        .normalize("NFD")
        .replace(/\p{Diacritic}/gu, "")
        .replace(/['’‘`]/g, "")
        .replace(/&/g, " and ")
        .replace(/#/g, " pound ")
        .replace(/\*/g, " asterisk ")
        .replace(/\./g, "")
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-+|-+$/g, "");
}
// Pull emoji graphemes out of an arbitrary string, so a query the user *pasted a glyph into*
// (e.g. "✝️" or "my 🐸 frog") is matched by glyph, not just indexed keywords. Splits on grapheme
// clusters (keeping ZWJ sequences + skin tones intact) and keeps any cluster that is pictographic.
const PICTO = /\p{Extended_Pictographic}/u;
function extractEmoji(s) {
    const out = [];
    const seg = typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null;
    if (seg) {
        for (const { segment } of seg.segment(s))
            if (PICTO.test(segment))
                out.push(segment);
    }
    else {
        for (const ch of s)
            if (PICTO.test(ch))
                out.push(ch);
    }
    return out;
}
let cached = null;
let inFlight = null;
/**
 * Load (and cache) the emoji dataset + search index. The first call dynamically imports
 * `emojibase-data` and `flexsearch`; subsequent calls resolve instantly from cache.
 */
export function loadEmoji() {
    if (cached)
        return Promise.resolve(cached);
    if (inFlight)
        return inFlight;
    inFlight = build();
    return inFlight;
}
/**
 * The dataset if {@link loadEmoji} has already resolved, else null — a synchronous peek for render
 * paths (an emoji renderer can't await), which then kick off `loadEmoji()` and re-render.
 */
export function loadedEmoji() {
    return cached;
}
// Try to load FlexSearch. It's an *optional* peer: if it isn't installed (or fails to load) we
// return null and fall back to a built-in linear substring matcher, so emoji search still works.
async function loadFlex() {
    try {
        const flexMod = await import(/* @vite-ignore */ "flexsearch");
        const Ctor = flexMod.Document ??
            flexMod.default?.Document;
        return Ctor ? (cfg) => new Ctor(cfg) : null;
    }
    catch {
        return null;
    }
}
async function build() {
    const [dataMod, makeFlexDoc] = await Promise.all([
        // The `type: 'json'` attribute is required by Node's ESM loader (bundlers infer it from the
        // extension, but Node refuses a JSON module without it) — so the core also loads under SSR.
        import("emojibase-data/en/data.json", { with: { type: "json" } }),
        loadFlex(),
    ]);
    const raw = (dataMod.default ?? dataMod);
    // Keep every emoji that belongs to a displayable category. We deliberately do NOT filter on
    // emojibase's `type` field: that flags an emoji's *default presentation* (1 = emoji-style,
    // 0 = text-style like ✝️ ☦️ ☪️), not its qualification level. `r.emoji` already holds the
    // fully-qualified (FE0F) form for both, so filtering on `type` just hid renderable symbols.
    const groupIds = new Set(EMOJI_GROUPS.map((g) => g.id));
    const all = [];
    const terms = [];
    for (const r of raw) {
        if (!r.emoji || r.group === undefined || !groupIds.has(r.group))
            continue;
        all.push({ emoji: r.emoji, label: r.label, group: r.group });
        terms.push([r.label, ...(r.tags ?? []), ...(r.shortcodes ?? [])].join(" "));
    }
    // Glyph → entry lookup so a *pasted* emoji resolves to its dataset entry. Keyed on the glyph
    // with variation selectors (U+FE0F) stripped, so "✝" and "✝️" both match.
    const norm = (e) => e.replace(/\uFE0F/g, "");
    const byEmoji = new Map();
    for (const e of all)
        byEmoji.set(norm(e.emoji), e);
    // Build the FlexSearch index when the dep is available; otherwise `index` stays null and the
    // search below uses a linear substring scan over the same `terms`.
    let index = null;
    if (makeFlexDoc) {
        index = makeFlexDoc({ tokenize: "forward", document: { id: "id", index: ["terms"] } });
        all.forEach((_, i) => index.add({ id: i, terms: terms[i] ?? "" }));
    }
    // Lower-cased terms for the fallback matcher (only built when FlexSearch is absent).
    const lowerTerms = index ? null : terms.map((t) => t.toLowerCase());
    const byGroup = EMOJI_GROUPS.map((g) => ({
        ...g,
        items: all.filter((e) => e.group === g.id),
    }));
    const search = (q) => {
        const query = q.trim();
        if (!query)
            return [];
        const seen = new Set();
        const out = [];
        const push = (e) => {
            if (seen.has(e.emoji))
                return;
            seen.add(e.emoji);
            out.push(e);
        };
        // Pasted glyphs first: resolve to the dataset entry when known, otherwise surface the glyph
        // itself as a selectable result so a copied emoji *always* turns up — even one we don't ship.
        for (const g of extractEmoji(query)) {
            push(byEmoji.get(norm(g)) ?? { emoji: g, label: g, group: -1 });
        }
        // Then keyword matches over label + tags + shortcodes — FlexSearch when present, else a
        // linear substring scan (slower but dependency-free; fine for ~1.8k rows).
        if (index) {
            for (const field of index.search(query, { limit: 250 })) {
                for (const id of field.result) {
                    const e = all[id];
                    if (e)
                        push(e);
                }
            }
        }
        else if (lowerTerms) {
            const needle = query.toLowerCase();
            for (let i = 0; i < all.length && out.length < 250; i++) {
                if (lowerTerms[i].includes(needle))
                    push(all[i]);
            }
        }
        return out;
    };
    const iconName = (e) => {
        const entry = byEmoji.get(norm(e));
        return entry ? emojiIconName(entry.label) : null;
    };
    cached = { all, byGroup, search, iconName };
    inFlight = null;
    return cached;
}