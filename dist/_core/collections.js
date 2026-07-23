// A pluggable icon set. The "Icon" tab is backed by one or more collections; the core only knows
// their *data* (a curated, sectioned list of icon names + search keywords). Turning a name into an
// actual glyph is the renderer's job (a framework adapter): Lucide, Iconify, unplugin-icons, a
// custom sprite sheet — anything. That keeps the picker icon-library-agnostic.
//
// The stored value for a chosen icon is `{ kind: 'icon', collection: <id>, name: <entry.name> }`.
// Convention: `name` is the set-local, kebab-case id (e.g. `folder-open`, `home-line`) — the same
// string Iconify uses after the prefix — so one value can be rendered by whichever library you wire
// up.
/** Default substring search over each entry's name + keywords. */
function defaultSearch(sections) {
    return (query) => {
        const q = query.trim().toLowerCase();
        if (!q)
            return [];
        const out = [];
        for (const s of sections) {
            for (const it of s.items) {
                if (it.name.toLowerCase().includes(q) ||
                    it.keywords?.some((k) => k.toLowerCase().includes(q))) {
                    out.push(it);
                }
            }
        }
        return out;
    };
}
/** Build an {@link IconCollection} from sections, with an optional custom search. */
export function defineCollection(init) {
    return {
        id: init.id,
        label: init.label,
        sections: init.sections,
        search: init.search ?? defaultSearch(init.sections),
    };
}
/**
 * Convenience for an Iconify-backed set: the collection `id` is the Iconify prefix (`ri`, `mdi`,
 * `ph`, …) and each entry `name` is the icon name after that prefix. Pair it with the adapter's
 * Iconify renderer, which resolves `${id}:${name}` (e.g. `ri:home-line`).
 */
export function iconifyCollection(prefix, label, sections) {
    return defineCollection({ id: prefix, label, sections });
}