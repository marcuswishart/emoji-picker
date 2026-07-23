// @marcuswishart/emoji-picker-core — the framework-agnostic foundation. Pure TypeScript, no UI
// framework: value types, colour tones, the emoji dataset + search, the pluggable icon-collection
// model, the built-in Lucide collection, and a headless icon display model. Consume it directly
// from Vue, Solid, Angular, vanilla JS, or via the Svelte / React adapters.

// Value + colour types.
export type { IconColor, IconKind, IconValue, IconPatch, UploadedIcon } from "./types.js";
export { ICON_COLORS, iconPatch } from "./types.js";

// Colour helpers.
export {
  ICON_CLASS_TONES,
  iconTone,
  tagTone,
  letterColor,
  type IconClassTone,
  type ColorTone,
} from "./colors.js";

// Emoji dataset + search (lazy; `flexsearch` optional, `emojibase-data` required for the emoji tab).
export {
  loadEmoji,
  loadedEmoji,
  emojiIconName,
  EMOJI_GROUPS,
  type EmojiEntry,
  type EmojiSource,
} from "./emoji.js";

// Pluggable icon collections.
export {
  defineCollection,
  iconifyCollection,
  type IconCollection,
  type IconSection,
  type IconEntry,
} from "./collections.js";

// The built-in Lucide collection + slug helpers renderers need.
export {
  lucideCollection,
  LUCIDE_COLLECTION_ID,
  LUCIDE_SLUGS,
  slugOf,
  pascalOf,
} from "./lucide.js";
export { LUCIDE_GROUP_NAMES, type LucideGroupNames } from "./lucide-groups.js";

// Headless display model + style serialisers.
export {
  iconDisplayModel,
  styleToString,
  styleToReact,
  type IconDisplayInput,
  type IconDisplayModel,
  type DisplayBox,
  type StyleRec,
} from "./display.js";
