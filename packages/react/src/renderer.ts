import type { CSSProperties, ReactNode } from 'react';

/**
 * Turns a `{ collection, name }` icon reference into a rendered glyph. This is the seam that makes
 * the picker icon-library-agnostic: pass the Lucide renderer, the Iconify renderer, or your own
 * (e.g. a map of unplugin-icons components). `opts.style` already carries the colour + any sizing
 * the display model computed; `sizePx` is the glyph's pixel size.
 */
export type IconRenderer = (
  icon: { collection: string; name: string },
  opts: { sizePx: number; className?: string; style?: CSSProperties },
) => ReactNode;

/**
 * Route to a different renderer per collection id, with an optional fallback — e.g.
 * `byCollection({ lucide: lucideRenderer }, iconifyRenderer)` renders Lucide icons from the
 * tree-shaken package and everything else through Iconify.
 */
export function byCollection(map: Record<string, IconRenderer>, fallback?: IconRenderer): IconRenderer {
  return (icon, opts) => (map[icon.collection] ?? fallback)?.(icon, opts) ?? null;
}
