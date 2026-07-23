// A pluggable icon set. The "Icon" tab is backed by one or more collections; the core only knows
// their *data* (a curated, sectioned list of icon names + search keywords). Turning a name into an
// actual glyph is the renderer's job (a framework adapter): Lucide, Iconify, unplugin-icons, a
// custom sprite sheet — anything. That keeps the picker icon-library-agnostic.
//
// The stored value for a chosen icon is `{ kind: 'icon', collection: <id>, name: <entry.name> }`.
// Convention: `name` is the set-local, kebab-case id (e.g. `folder-open`, `home-line`) — the same
// string Iconify uses after the prefix — so one value can be rendered by whichever library you wire
// up.

export type IconEntry = {
  /** The set-local id, kebab-case (e.g. `folder-open`). This is what gets stored. */
  name: string;
  /** Extra search terms beyond the name (a human label, synonyms). */
  keywords?: readonly string[];
};

export type IconSection = { label: string; items: IconEntry[] };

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

/** Default substring search over each entry's name + keywords. */
function defaultSearch(sections: IconSection[]) {
  return (query: string): IconEntry[] => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    const out: IconEntry[] = [];
    for (const s of sections) {
      for (const it of s.items) {
        if (
          it.name.toLowerCase().includes(q) ||
          it.keywords?.some((k) => k.toLowerCase().includes(q))
        ) {
          out.push(it);
        }
      }
    }
    return out;
  };
}

/** Build an {@link IconCollection} from sections, with an optional custom search. */
export function defineCollection(init: {
  id: string;
  label: string;
  sections: IconSection[];
  search?: (q: string) => IconEntry[];
}): IconCollection {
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
export function iconifyCollection(
  prefix: string,
  label: string,
  sections: IconSection[],
): IconCollection {
  return defineCollection({ id: prefix, label, sections });
}
