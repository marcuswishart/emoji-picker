"use client";

import {
  iconDisplayModel,
  styleToReact,
  type IconDisplayInput,
  type IconDisplayModel,
  type StyleRec,
} from "@marcuswishart/emoji-picker-core";
import type { CSSProperties, ReactNode } from "react";

import { lucideRenderer } from "./lucide.js";
import { textEmojiRenderer, type EmojiRenderer, type IconRenderer } from "./renderer.js";

// Core emits kebab-case CSS records; React wants a CSSProperties object.
const rstyle = (r: StyleRec): CSSProperties => styleToReact(r) as CSSProperties;

export type IconDisplayProps = IconDisplayInput & {
  /** How to render a named icon. Defaults to the Lucide renderer. */
  renderIcon?: IconRenderer;
  /** How to render a chosen emoji. Defaults to the platform's emoji font. */
  renderEmoji?: EmojiRenderer;
};

// Render the model's glyph (without the optional box wrapper).
function glyph(
  m: IconDisplayModel,
  renderIcon: IconRenderer,
  renderEmoji: EmojiRenderer,
): ReactNode {
  switch (m.variant) {
    case "icon":
      return renderIcon(
        { collection: m.collection, name: m.name },
        { sizePx: m.sizePx, className: m.className || undefined, style: rstyle(m.style) },
      );
    case "emoji":
      return renderEmoji(m.emoji, { sizePx: m.sizePx, style: rstyle(m.style) });
    case "svg":
      return <img src={m.url} alt="" style={rstyle(m.style)} />;
    case "letter":
      // With a box, the letter's font/colour live on the box, so the child is just the character.
      return m.box ? m.letter : <span style={rstyle(m.style)}>{m.letter}</span>;
  }
}

/**
 * Render-only glyph for a chosen icon (named icon / emoji / uploaded SVG / coloured-letter
 * fallback), with optional `chip` and `stamp` variants for coloured surfaces. All of the branching
 * lives in the framework-agnostic `iconDisplayModel`; this is just the React view of it.
 */
export function IconDisplay({
  renderIcon = lucideRenderer,
  renderEmoji = textEmojiRenderer,
  ...input
}: IconDisplayProps) {
  const m = iconDisplayModel(input);
  const inner = glyph(m, renderIcon, renderEmoji);
  if (m.box) return <span style={rstyle(m.box.style)}>{inner}</span>;
  return <>{inner}</>;
}
