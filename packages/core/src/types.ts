// Value + colour types shared by every framework adapter. These are plain, storage-agnostic
// shapes: the picker emits them, and the host app decides how to persist them. Nothing here
// imports a UI framework, a backend, or a database.

/**
 * The fixed colour palette the picker offers (swatches + letter / tint tones). A plain union so
 * callers can store and compare it without pulling in an enum. 18 colours: zinc (neutral) plus 17
 * hues spread ~20° apart around the wheel, so any two picked at random stay distinguishable even
 * across a long list of entries.
 */
export type IconColor =
  | 'zinc'
  | 'red'
  | 'orange'
  | 'amber'
  | 'yellow'
  | 'lime'
  | 'green'
  | 'emerald'
  | 'teal'
  | 'cyan'
  | 'sky'
  | 'blue'
  | 'indigo'
  | 'violet'
  | 'purple'
  | 'fuchsia'
  | 'pink'
  | 'rose';

/** The kind of glyph an entity carries. Absent / `null` means the default coloured-letter fallback. */
export type IconKind = 'icon' | 'svg' | 'emoji';

/**
 * What the picker emits when a glyph is chosen.
 * - `none` resets to the default coloured letter (all icon fields cleared).
 * - `icon` is a named icon from a pluggable set — `collection` is the set id (`lucide`, `ri`,
 *   `mdi`, …) and `name` the set-local id (kebab, e.g. `folder-open`). Icon-library-agnostic: a
 *   renderer (Lucide, Iconify, unplugin-icons, …) turns it into an actual glyph.
 * - `svg` carries an opaque storage `key` (whatever the host persisted) plus a renderable `url`.
 */
export type IconValue =
  | { kind: 'none' }
  | { kind: 'icon'; collection: string; name: string }
  | { kind: 'emoji'; emoji: string }
  | { kind: 'svg'; key: string; mimeType: string; url: string };

/**
 * A flat, normalised set of icon fields — handy for `PATCH`-ing an entity, since every field is
 * always present so the previously-active one is cleared when the kind changes.
 */
export type IconPatch = {
  iconCollection: string | null;
  iconName: string | null;
  emoji: string | null;
  key: string | null;
  mimeType: string | null;
};

/** Normalise an {@link IconValue} into flat {@link IconPatch} fields. */
export function iconPatch(v: IconValue): IconPatch {
  return {
    iconCollection: v.kind === 'icon' ? v.collection : null,
    iconName: v.kind === 'icon' ? v.name : null,
    emoji: v.kind === 'emoji' ? v.emoji : null,
    key: v.kind === 'svg' ? v.key : null,
    mimeType: v.kind === 'svg' ? v.mimeType : null,
  };
}

/** The swatch order shown under the Icon tab — zinc (neutral) first, then ascending hue. */
export const ICON_COLORS: IconColor[] = [
  'zinc',
  'red',
  'orange',
  'amber',
  'yellow',
  'lime',
  'green',
  'emerald',
  'teal',
  'cyan',
  'sky',
  'blue',
  'indigo',
  'violet',
  'purple',
  'fuchsia',
  'pink',
  'rose',
];

/**
 * A custom-library entry (an uploaded SVG / raster image) the host can pass into the Custom tab.
 * `key` is an opaque storage handle the host persists; `url` is anything renderable in an `<img>`.
 */
export type UploadedIcon = {
  id: string;
  name: string;
  mimeType: string;
  /** Opaque, stable storage key — copied onto the entity's icon field on select. */
  key: string | null;
  /** Renderable preview URL, or null if the bytes aren't available yet. */
  url: string | null;
};
