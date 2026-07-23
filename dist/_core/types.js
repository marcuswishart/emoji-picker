// Value + colour types shared by every framework adapter. These are plain, storage-agnostic
// shapes: the picker emits them, and the host app decides how to persist them. Nothing here
// imports a UI framework, a backend, or a database.
/** Normalise an {@link IconValue} into flat {@link IconPatch} fields. */
export function iconPatch(v) {
    return {
        iconCollection: v.kind === "icon" ? v.collection : null,
        iconName: v.kind === "icon" ? v.name : null,
        emoji: v.kind === "emoji" ? v.emoji : null,
        key: v.kind === "svg" ? v.key : null,
        mimeType: v.kind === "svg" ? v.mimeType : null,
    };
}
/** The swatch order shown under the Icon tab — zinc (neutral) first, then ascending hue. */
export const ICON_COLORS = [
    "zinc",
    "red",
    "orange",
    "amber",
    "yellow",
    "lime",
    "green",
    "emerald",
    "teal",
    "cyan",
    "sky",
    "blue",
    "indigo",
    "violet",
    "purple",
    "fuchsia",
    "pink",
    "rose",
];