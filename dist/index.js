// @marcuswishart/emoji-picker-react — the React adapter. Thin views over the framework-agnostic
// core, plus a pluggable icon renderer (Lucide by default; Iconify from the `/iconify` subpath).
export { IconPicker } from "./IconPicker.js";
export { IconDisplay } from "./IconDisplay.js";
export { EmojiPicker } from "./EmojiPicker.js";
// Icon + emoji renderers.
export { lucideRenderer } from "./lucide.js";
export { byCollection, textEmojiRenderer, } from "./renderer.js";
// Re-export the core essentials so consumers need only one import in most cases.
export { lucideCollection, defineCollection, iconifyCollection, iconPatch, emojiIconName, ICON_COLORS, } from "./_core/index.js";