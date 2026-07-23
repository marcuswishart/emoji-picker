import type { IconColor } from './types.js';

// Colour helpers, self-contained so the package carries its own palette. Two flavours:
//   • `iconTone` — literal Tailwind class strings per colour (swatch fill + Lucide label colour).
//     Whole class strings, since a JIT can't see interpolated ones.
//   • `tagTone` / `letterColor` — oklch {bg, fg} pairs computed at runtime, for the soft same-hue
//     tints behind emoji / custom / letter glyphs (and chosen-colour Lucide chips).

export type IconClassTone = { bar: string; text: string };

/** `bar` is the solid swatch fill; `text` the readable label colour for a Lucide glyph. */
export const ICON_CLASS_TONES: Record<IconColor, IconClassTone> = {
  zinc: { bar: 'bg-zinc-500', text: 'text-zinc-700 dark:text-zinc-300' },
  red: { bar: 'bg-red-500', text: 'text-red-700 dark:text-red-400' },
  orange: { bar: 'bg-orange-500', text: 'text-orange-700 dark:text-orange-400' },
  amber: { bar: 'bg-amber-500', text: 'text-amber-700 dark:text-amber-400' },
  yellow: { bar: 'bg-yellow-500', text: 'text-yellow-700 dark:text-yellow-400' },
  lime: { bar: 'bg-lime-500', text: 'text-lime-700 dark:text-lime-400' },
  green: { bar: 'bg-green-500', text: 'text-green-700 dark:text-green-400' },
  emerald: { bar: 'bg-emerald-500', text: 'text-emerald-700 dark:text-emerald-400' },
  teal: { bar: 'bg-teal-500', text: 'text-teal-700 dark:text-teal-400' },
  cyan: { bar: 'bg-cyan-500', text: 'text-cyan-700 dark:text-cyan-400' },
  sky: { bar: 'bg-sky-500', text: 'text-sky-700 dark:text-sky-400' },
  blue: { bar: 'bg-blue-500', text: 'text-blue-700 dark:text-blue-400' },
  indigo: { bar: 'bg-indigo-500', text: 'text-indigo-700 dark:text-indigo-400' },
  violet: { bar: 'bg-violet-500', text: 'text-violet-700 dark:text-violet-400' },
  purple: { bar: 'bg-purple-500', text: 'text-purple-700 dark:text-purple-400' },
  fuchsia: { bar: 'bg-fuchsia-500', text: 'text-fuchsia-700 dark:text-fuchsia-400' },
  pink: { bar: 'bg-pink-500', text: 'text-pink-700 dark:text-pink-400' },
  rose: { bar: 'bg-rose-500', text: 'text-rose-700 dark:text-rose-400' },
};

export function iconTone(color: IconColor | null | undefined): IconClassTone {
  return ICON_CLASS_TONES[color ?? 'zinc'] ?? ICON_CLASS_TONES.zinc;
}

// Approximate oklch hue per colour (≈ the Tailwind-500 hue of each), so a soft avatar-style
// {bg, fg} can be built from a *chosen* colour — a light same-hue background with a dark, same-hue
// foreground that keeps enough contrast. Used for Lucide glyphs that should follow the entity's
// chosen colour rather than an id hash.
const TAG_HUE: Record<IconColor, number> = {
  zinc: 286,
  red: 25,
  orange: 48,
  amber: 70,
  yellow: 86,
  lime: 131,
  green: 150,
  emerald: 162,
  teal: 183,
  cyan: 215,
  sky: 237,
  blue: 260,
  indigo: 277,
  violet: 293,
  purple: 304,
  fuchsia: 322,
  pink: 354,
  rose: 16,
};

export type ColorTone = { bg: string; fg: string };

export function tagTone(color: IconColor | null | undefined): ColorTone {
  const c = color ?? 'zinc';
  const hue = TAG_HUE[c] ?? TAG_HUE.zinc;
  // Zinc is the neutral / no-colour case — keep it nearly greyscale so it doesn't read as a hue.
  const isNeutral = c === 'zinc';
  const bgChroma = isNeutral ? 0.012 : 0.07;
  const fgChroma = isNeutral ? 0.02 : 0.14;
  return {
    bg: `oklch(0.92 ${bgChroma} ${hue})`,
    fg: `oklch(0.45 ${fgChroma} ${hue})`,
  };
}

// Deterministic, evenly-distributed soft colour for the default-letter fallback, keyed by a stable
// id (so the colour survives renames). FNV-1a hash + avalanche mix so short, sequential ids
// decorrelate and spread across the hue wheel instead of clustering; hue, chroma and lightness are
// then pulled from disjoint slices of the hash. The same key always yields the same colour.
function hashString(str: string): number {
  let hash = 2166136261; // FNV-1a offset basis
  for (let i = 0; i < str.length; i++) {
    hash ^= str.charCodeAt(i);
    hash = Math.imul(hash, 16777619); // FNV-1a prime
  }
  // Avalanche (xorshift-multiply) so adjacent inputs land far apart.
  hash ^= hash >>> 16;
  hash = Math.imul(hash, 0x7feb352d);
  hash ^= hash >>> 15;
  hash = Math.imul(hash, 0x846ca68b);
  hash ^= hash >>> 16;
  return hash >>> 0; // unsigned 32-bit
}

// Round to 3 dp so the oklch() string stays clean (0.116, not 0.11599999999999999).
const round = (n: number) => Math.round(n * 1000) / 1000;

/**
 * Soft oklch {bg, fg} for a coloured-letter fallback, keyed by a stable identifier. Returns a
 * light same-hue background plus a readable same-hue foreground for the initial.
 */
export function letterColor(key: string | null | undefined): ColorTone {
  const hash = hashString(key && key.length ? key : 'unknown');
  const hue = hash % 360;
  const chroma = round(0.06 + ((hash >>> 9) % 5) * 0.014); // 0.060 – 0.116
  const light = round(0.93 - ((hash >>> 17) % 4) * 0.022); // 0.864 – 0.930
  return {
    bg: `oklch(${light} ${chroma} ${hue})`,
    fg: `oklch(0.42 0.13 ${hue})`,
  };
}
