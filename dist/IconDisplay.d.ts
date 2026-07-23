import { type IconDisplayInput } from "./_core/index.js";
import { type EmojiRenderer, type IconRenderer } from "./renderer.js";
export type IconDisplayProps = IconDisplayInput & {
    /** How to render a named icon. Defaults to the Lucide renderer. */
    renderIcon?: IconRenderer;
    /** How to render a chosen emoji. Defaults to the platform's emoji font. */
    renderEmoji?: EmojiRenderer;
};
/**
 * Render-only glyph for a chosen icon (named icon / emoji / uploaded SVG / coloured-letter
 * fallback), with optional `chip` and `stamp` variants for coloured surfaces. All of the branching
 * lives in the framework-agnostic `iconDisplayModel`; this is just the React view of it.
 */
export declare function IconDisplay({ renderIcon, renderEmoji, ...input }: IconDisplayProps): import("react").JSX.Element;