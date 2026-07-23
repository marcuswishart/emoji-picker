export type IconEntry = {
    /** The set-local id, kebab-case (e.g. `folder-open`). This is what gets stored. */
    name: string;
    /** Extra search terms beyond the name (a human label, synonyms). */
    keywords?: readonly string[];
};
export type IconSection = {
    label: string;
    items: IconEntry[];
};
export type IconCollection = {
    /** Stable id stored alongside the icon name (`lucide`, `ri`, `mdi`, …). */
    id: string;
    /** Human label shown in the collection switcher. */
    label: string;
    /** Curated icons grouped into named sections the picker renders as headers. */
    sections: IconSection[];
    /** Case-insensitive search over the collection; empty query → []. */
    search: (query: string) => IconEntry[];
};
/** Build an {@link IconCollection} from sections, with an optional custom search. */
export declare function defineCollection(init: {
    id: string;
    label: string;
    sections: IconSection[];
    search?: (q: string) => IconEntry[];
}): IconCollection;
/**
 * Convenience for an Iconify-backed set: the collection `id` is the Iconify prefix (`ri`, `mdi`,
 * `ph`, …) and each entry `name` is the icon name after that prefix. Pair it with the adapter's
 * Iconify renderer, which resolves `${id}:${name}` (e.g. `ri:home-line`).
 */
export declare function iconifyCollection(prefix: string, label: string, sections: IconSection[]): IconCollection;