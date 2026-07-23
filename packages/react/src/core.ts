// The whole framework-agnostic core, re-exported under `@marcuswishart/emoji-picker-react/core`.
//
// The main entry re-exports only the handful of core symbols most consumers need. This subpath is
// the escape hatch for the rest (`loadEmoji`, `iconDisplayModel`, `letterColor`, `tagTone`, …) —
// and it's the *only* way to reach them from a git install, where `@marcuswishart/emoji-picker-core`
// isn't separately resolvable and ships vendored inside this package instead.
export * from "@marcuswishart/emoji-picker-core";
