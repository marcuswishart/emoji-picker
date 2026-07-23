// @marcuswishart/emoji-picker-svelte — the Svelte 5 adapter. Thin views over the framework-agnostic
// core, plus a pluggable icon renderer (Lucide by default; Iconify from the `/iconify` subpath).

export { default as IconPicker } from "./IconPicker.svelte";
export { default as IconDisplay } from "./IconDisplay.svelte";
export { default as EmojiPicker } from "./EmojiPicker.svelte";
export { default as LucideRenderer } from "./lucide-renderer.svelte";
export { default as TextEmojiRenderer } from "./text-emoji-renderer.svelte";
export type {
  IconRenderer,
  IconRendererProps,
  EmojiRenderer,
  EmojiRendererProps,
} from "./renderer";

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
