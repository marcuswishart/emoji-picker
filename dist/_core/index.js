// @marcuswishart/emoji-picker-core — the framework-agnostic foundation. Pure TypeScript, no UI
// framework: value types, colour tones, the emoji dataset + search, the pluggable icon-collection
// model, the built-in Lucide collection, and a headless icon display model. Consume it directly
// from Vue, Solid, Angular, vanilla JS, or via the Svelte / React adapters.
export { ICON_COLORS, iconPatch } from "./types.js";
// Colour helpers.
export { ICON_CLASS_TONES, iconTone, tagTone, letterColor, } from "./colors.js";
// Emoji dataset + search (lazy; `flexsearch` optional, `emojibase-data` required for the emoji tab).
export { loadEmoji, loadedEmoji, emojiIconName, EMOJI_GROUPS, } from "./emoji.js";
// Pluggable icon collections.
export { defineCollection, iconifyCollection, } from "./collections.js";
// The built-in Lucide collection + slug helpers renderers need.
export { lucideCollection, LUCIDE_COLLECTION_ID, LUCIDE_SLUGS, slugOf, pascalOf, } from "./lucide.js";
export { LUCIDE_GROUP_NAMES } from "./lucide-groups.js";
// Headless display model + style serialisers.
export { iconDisplayModel, styleToString, styleToReact, } from "./display.js";