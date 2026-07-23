import { defineCollection, type IconCollection } from './collections.js';
import { LUCIDE_GROUP_NAMES } from './lucide-groups.js';

// The built-in Lucide collection. Core holds only *names* and their kebab-case *slugs* — never a
// concrete icon component — so it stays framework-free. Each adapter maps a slug to its own icon:
// `lucide-react` (PascalCase named export), `@lucide/svelte/icons/<slug>`, or `lucide:<slug>` via
// Iconify. The stored value is `{ kind:'icon', collection:'lucide', name:'<slug>' }`.

/** The collection id used for the built-in Lucide set. */
export const LUCIDE_COLLECTION_ID = 'lucide';

// Names whose slug isn't just the kebab-case of the name.
const SLUG_OVERRIDES: Record<string, string> = {
  Building: 'building-2',
};

/** The Lucide slug for a curated icon name, e.g. `ChartColumn` → `chart-column`. */
export function slugOf(name: string): string {
  return SLUG_OVERRIDES[name] ?? name.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
}

/** Convert a slug back to the PascalCase Lucide component name, e.g. `building-2` → `Building2`. */
export function pascalOf(slug: string): string {
  return slug.replace(/(^|-)([a-z0-9])/g, (_, __, c: string) => c.toUpperCase());
}

// Every curated Lucide slug, in display order — handy for adapters that pre-build a slug→component map.
export const LUCIDE_SLUGS: string[] = LUCIDE_GROUP_NAMES.flatMap((g) => g.names.map(slugOf));

/** The Lucide collection: curated sections, each entry keyed by slug with the PascalCase name as a keyword. */
export const lucideCollection: IconCollection = defineCollection({
  id: LUCIDE_COLLECTION_ID,
  label: 'Lucide',
  sections: LUCIDE_GROUP_NAMES.map((g) => ({
    label: g.label,
    items: g.names.map((name) => ({ name: slugOf(name), keywords: [name] })),
  })),
});
