// @marcuswishart/emoji-picker-react — the React adapter. Thin views over the framework-agnostic
// core, plus a pluggable icon renderer (Lucide by default; Iconify from the `/iconify` subpath).

export { IconPicker, type IconPickerProps } from "./IconPicker.js";
export { IconDisplay, type IconDisplayProps } from "./IconDisplay.js";
export { EmojiPicker, type EmojiPickerProps } from "./EmojiPicker.js";

// Icon + emoji renderers.
export { lucideRenderer } from "./lucide.js";
export {
  byCollection,
  textEmojiRenderer,
  type IconRenderer,
  type EmojiRenderer,
} from "./renderer.js";

// Re-export the core essentials so consumers need only one import in most cases.
export {
  lucideCollection,
  defineCollection,
  iconifyCollection,
  iconPatch,
  emojiIconName,
  ICON_COLORS,
  type IconValue,
  type IconColor,
  type IconKind,
  type IconPatch,
  type IconCollection,
  type IconEntry,
  type UploadedIcon,
} from "@marcuswishart/emoji-picker-core";
