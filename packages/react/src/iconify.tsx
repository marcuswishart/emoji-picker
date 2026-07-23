import { Icon } from '@iconify/react';

import type { IconRenderer } from './renderer.js';

/**
 * Renders icons through Iconify (`@iconify/react`) — a single renderer that covers *every* Iconify
 * set: Lucide (`lucide`), Remix (`ri`), Material Design (`mdi`), Phosphor (`ph`), and 200k+ more.
 * The icon reference maps to Iconify's `${collection}:${name}` id (e.g. `ri:home-line`).
 *
 * Import from the `/iconify` subpath so `@iconify/react` stays an optional peer:
 *   import { iconifyRenderer } from '@marcuswishart/emoji-picker-react/iconify';
 */
export const iconifyRenderer: IconRenderer = ({ collection, name }, { sizePx, className, style }) => (
  <Icon
    icon={`${collection}:${name}`}
    width={sizePx}
    height={sizePx}
    className={className}
    style={style}
    aria-hidden
  />
);
