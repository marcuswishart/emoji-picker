import { type IconCollection, type IconColor, type IconValue, type UploadedIcon } from "./_core/index.js";
import { type EmojiRenderer, type IconRenderer } from "./renderer.js";
export type IconPickerProps = {
    /** The current selection (drives the trigger + preview). */
    value: IconValue;
    color: IconColor;
    name?: string;
    /** Stable id for the default-letter colour (prefer an entity id so it survives renames). */
    colorKey?: string | null;
    size?: number;
    /** Icon sets shown under the Icon tab. Defaults to the built-in Lucide collection. */
    collections?: IconCollection[];
    /** How to render a named icon. Defaults to the Lucide renderer. */
    renderIcon?: IconRenderer;
    /**
     * How to render a chosen emoji — in the trigger, the preview *and* the Emoji tab's grid.
     * Defaults to the platform's emoji font (so the artwork differs across macOS / Windows /
     * Android); pass `iconifyEmojiRenderer()` from the `/iconify` subpath to pin one style.
     */
    renderEmoji?: EmojiRenderer;
    /** The custom-icon library (uploaded SVGs / images) shown under the Custom tab. */
    assets?: UploadedIcon[];
    /**
     * Upload handler. When present, the Custom tab shows an upload control; the host stores the file
     * and resolves the persisted icon (auto-selected), or `null` to not select. Throwing rejects the
     * upload (the message goes to `onError`). Omit to hide uploads entirely.
     */
    onUpload?: (file: File) => Promise<UploadedIcon | null>;
    uploadAccept?: string;
    uploadLabel?: string;
    disabled?: boolean;
    onPick: (value: IconValue) => void;
    onColor: (color: IconColor) => void;
    /** Upload error sink; defaults to `console.error`. */
    onError?: (message: string) => void;
};
export declare function IconPicker({ value, color, name, colorKey, size, collections, renderIcon, renderEmoji, assets, onUpload, uploadAccept, uploadLabel, disabled, onPick, onColor, onError, }: IconPickerProps): import("react").JSX.Element;