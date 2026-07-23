import type { Component } from 'svelte';

/**
 * Props every icon renderer receives. A renderer is just a Svelte component that turns a
 * `{ collection, name }` reference into a glyph — pass the Lucide renderer, the Iconify renderer,
 * or your own (e.g. a wrapper around unplugin-icons components).
 */
export type IconRendererProps = {
  collection: string;
  name: string;
  sizePx: number;
  class?: string;
  style?: string;
};

/** A Svelte component that renders a named icon. */
export type IconRenderer = Component<IconRendererProps>;
