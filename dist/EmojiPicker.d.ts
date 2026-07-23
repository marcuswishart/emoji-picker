import { type EmojiRenderer } from "./renderer.js";
export type EmojiPickerProps = {
    onSelect: (emoji: string) => void;
    /**
     * How to draw each emoji in the grid. Defaults to the platform's emoji font — pass the same
     * renderer you give `IconPicker` / `IconDisplay` so the grid matches the chosen glyph.
     */
    renderEmoji?: EmojiRenderer;
};
/** The Emoji tab: lazy-loads the emoji dataset + search on first mount. */
export declare function EmojiPicker({ onSelect, renderEmoji }: EmojiPickerProps): import("react").JSX.Element;