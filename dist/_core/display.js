import { iconTone, letterColor, tagTone } from "./colors.js";
const px = (n) => `${n}px`;
// Base style for a filled round/rounded box that centres its child.
const centredBox = (sizePx, radius, extra) => ({
    sizePx,
    style: {
        display: "inline-flex",
        "align-items": "center",
        "justify-content": "center",
        width: px(sizePx),
        height: px(sizePx),
        "border-radius": radius,
        ...extra,
    },
});
/**
 * Resolve a selection into a render descriptor. Never throws; an absent icon falls back to the
 * coloured-letter variant, matching the picker's own default glyph.
 */
export function iconDisplayModel(input) {
    const { kind, iconCollection, iconName, emoji, svgUrl, color = "zinc", name = "", colorKey = null, size = 20, chip = false, stamp = false, } = input;
    const hasIcon = kind === "icon" && !!iconCollection && !!iconName;
    const letter = (name.trim()[0] ?? "?").toUpperCase();
    const tone = iconTone(color); // plain-icon text tone (Tailwind class, follows currentColor)
    const proj = tagTone(color); // chosen-colour soft {bg, fg} for chip/stamp icons
    const letterTone = letterColor(colorKey ?? name); // key-derived soft {bg, fg}
    const iconModel = (sizePx, style, className, box) => ({
        variant: "icon",
        collection: iconCollection,
        name: iconName,
        sizePx,
        style,
        className,
        box,
    });
    // Emoji default to a *text* glyph, so the pixel size is expressed as a font size. `sizePx` carries
    // the same number for renderers that draw the emoji as an image instead (see `renderEmoji`), where
    // an em box isn't available to size against.
    const emojiModel = (sizePx, box) => ({
        variant: "emoji",
        emoji: emoji,
        sizePx,
        style: { "font-size": px(sizePx), "line-height": "1" },
        box,
    });
    if (chip) {
        if (hasIcon) {
            return iconModel(size * 0.66, { color: proj.fg }, "", centredBox(size, "9999px", { "background-color": proj.bg }));
        }
        if (kind === "emoji" && emoji) {
            return emojiModel(size * 0.6, centredBox(size, "9999px", { "background-color": letterTone.bg }));
        }
        if (kind === "svg" && svgUrl) {
            return {
                variant: "svg",
                url: svgUrl,
                style: { width: px(size * 0.82), height: px(size * 0.82), "object-fit": "contain" },
                box: centredBox(size, "9999px", { "background-color": letterTone.bg, overflow: "hidden" }),
            };
        }
        return {
            variant: "letter",
            letter,
            style: {},
            box: centredBox(size, "9999px", {
                "background-color": letterTone.bg,
                color: letterTone.fg,
                "font-size": px(size * 0.55),
                "font-weight": "600",
            }),
        };
    }
    if (stamp) {
        if (hasIcon) {
            return iconModel(size, { color: proj.fg }, "", null);
        }
        if (kind === "emoji" && emoji) {
            return emojiModel(size * 0.9, null);
        }
        if (kind === "svg" && svgUrl) {
            return {
                variant: "svg",
                url: svgUrl,
                style: { width: px(size), height: px(size), "object-fit": "contain" },
                box: null,
            };
        }
        return {
            variant: "letter",
            letter,
            style: {
                "font-size": px(size * 0.85),
                "line-height": "1",
                color: letterTone.fg,
                "font-weight": "600",
            },
            box: null,
        };
    }
    // Plain (default): bare glyph, coloured-letter tile as the fallback.
    if (hasIcon) {
        return iconModel(size, {}, tone.text, null);
    }
    if (kind === "emoji" && emoji) {
        return emojiModel(size * 0.9, null);
    }
    if (kind === "svg" && svgUrl) {
        return {
            variant: "svg",
            url: svgUrl,
            style: { width: px(size), height: px(size), "object-fit": "contain" },
            box: null,
        };
    }
    return {
        variant: "letter",
        letter,
        style: {},
        box: centredBox(size, "0.25rem", {
            "background-color": letterTone.bg,
            color: letterTone.fg,
            "font-size": px(size * 0.55),
            "font-weight": "600",
        }),
    };
}
/** Serialise a {@link StyleRec} to a `style=""` string (Svelte / Vue / Solid / vanilla). */
export function styleToString(rec) {
    return Object.entries(rec)
        .map(([k, v]) => `${k}: ${v}`)
        .join("; ");
}
/** Serialise a {@link StyleRec} to a React `style={}` object (camelCased keys, custom props kept). */
export function styleToReact(rec) {
    const out = {};
    for (const [k, v] of Object.entries(rec)) {
        const key = k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        out[key] = v;
    }
    return out;
}