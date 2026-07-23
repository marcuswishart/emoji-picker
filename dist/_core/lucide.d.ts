import { type IconCollection } from "./collections.js";
/** The collection id used for the built-in Lucide set. */
export declare const LUCIDE_COLLECTION_ID = "lucide";
/** The Lucide slug for a curated icon name, e.g. `ChartColumn` → `chart-column`. */
export declare function slugOf(name: string): string;
/** Convert a slug back to the PascalCase Lucide component name, e.g. `building-2` → `Building2`. */
export declare function pascalOf(slug: string): string;
export declare const LUCIDE_SLUGS: string[];
/** The Lucide collection: curated sections, each entry keyed by slug with the PascalCase name as a keyword. */
export declare const lucideCollection: IconCollection;