"use client";
import { Fragment as _Fragment, jsx as _jsx } from "react/jsx-runtime";
import { iconDisplayModel, styleToReact, } from "./_core/index.js";
import { lucideRenderer } from "./lucide.js";
import { textEmojiRenderer } from "./renderer.js";
// Core emits kebab-case CSS records; React wants a CSSProperties object.
const rstyle = (r) => styleToReact(r);
// Render the model's glyph (without the optional box wrapper).
function glyph(m, renderIcon, renderEmoji) {
    switch (m.variant) {
        case "icon":
            return renderIcon({ collection: m.collection, name: m.name }, { sizePx: m.sizePx, className: m.className || undefined, style: rstyle(m.style) });
        case "emoji":
            return renderEmoji(m.emoji, { sizePx: m.sizePx, style: rstyle(m.style) });
        case "svg":
            return _jsx("img", { src: m.url, alt: "", style: rstyle(m.style) });
        case "letter":
            // With a box, the letter's font/colour live on the box, so the child is just the character.
            return m.box ? m.letter : _jsx("span", { style: rstyle(m.style), children: m.letter });
    }
}
/**
 * Render-only glyph for a chosen icon (named icon / emoji / uploaded SVG / coloured-letter
 * fallback), with optional `chip` and `stamp` variants for coloured surfaces. All of the branching
 * lives in the framework-agnostic `iconDisplayModel`; this is just the React view of it.
 */
export function IconDisplay({ renderIcon = lucideRenderer, renderEmoji = textEmojiRenderer, ...input }) {
    const m = iconDisplayModel(input);
    const inner = glyph(m, renderIcon, renderEmoji);
    if (m.box)
        return _jsx("span", { style: rstyle(m.box.style), children: inner });
    return _jsx(_Fragment, { children: inner });
}