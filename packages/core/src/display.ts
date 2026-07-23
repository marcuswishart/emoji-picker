import { iconTone, letterColor, tagTone } from "./colors.js";
import type { IconColor, IconKind } from "./types.js";

// Headless render model for a chosen glyph. This is the one piece of "view" logic that would
// otherwise be re-implemented in every framework, so it lives here as a pure function: give it the
// current selection and it returns a small descriptor (which variant, what inline styles, the
// fallback letter, the icon collection + name to look up). A Svelte / React / Vue / Solid / vanilla
// component is then a ~40-line switch over the result — see the adapters for reference renderers.

export type IconDisplayInput = {
  kind: IconKind | null | undefined;
  /** For `kind: 'icon'` — the collection id and set-local name (e.g. `lucide` / `folder-open`). */
  iconCollection?: string | null;
  iconName?: string | null;
  emoji?: string | null;
  /** URL for an uploaded SVG / raster icon. */
  svgUrl?: string | null;
  /** Fallback tint + the colour behind a letter when there's no icon. */
  color?: IconColor | null;
  /** Text to derive the fallback letter from (entity name). */
  name?: string;
  /** Stable id for the fallback letter's colour (prefer an entity id so it survives renames). */
  colorKey?: string | null;
  /** Pixel size of the glyph box. */
  size?: number;
  /**
   * Draw a filled, avatar-style chip behind the glyph (for use where a bare glyph would vanish
   * against a coloured surface). Emoji / SVG / letter take the key-derived soft background the
   * letter uses; a named icon takes the entity's *chosen* colour, drawn dark-on-soft.
   */
  chip?: boolean;
  /**
   * "Stamp" the glyph straight onto a surface that's already the entity's colour — no chip /
   * background tile. The letter fallback is drawn foreground-only (the surface supplies the bg).
   */
  stamp?: boolean;
};

/** A map of kebab-case CSS declarations. Serialise with {@link styleToString} / {@link styleToReact}. */
export type StyleRec = Record<string, string>;

/** The optional filled box drawn around a glyph (chip mode, or the letter tile). */
export type DisplayBox = { sizePx: number; style: StyleRec };

export type IconDisplayModel =
  | {
      variant: "icon";
      collection: string;
      name: string;
      sizePx: number;
      style: StyleRec;
      className: string;
      box: DisplayBox | null;
    }
  | { variant: "emoji"; emoji: string; sizePx: number; style: StyleRec; box: DisplayBox | null }
  | { variant: "svg"; url: string; style: StyleRec; box: DisplayBox | null }
  | { variant: "letter"; letter: string; style: StyleRec; box: DisplayBox | null };

const px = (n: number) => `${n}px`;

// Base style for a filled round/rounded box that centres its child.
const centredBox = (sizePx: number, radius: string, extra: StyleRec): DisplayBox => ({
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
export function iconDisplayModel(input: IconDisplayInput): IconDisplayModel {
  const {
    kind,
    iconCollection,
    iconName,
    emoji,
    svgUrl,
    color = "zinc",
    name = "",
    colorKey = null,
    size = 20,
    chip = false,
    stamp = false,
  } = input;

  const hasIcon = kind === "icon" && !!iconCollection && !!iconName;
  const letter = (name.trim()[0] ?? "?").toUpperCase();
  const tone = iconTone(color); // plain-icon text tone (Tailwind class, follows currentColor)
  const proj = tagTone(color); // chosen-colour soft {bg, fg} for chip/stamp icons
  const letterTone = letterColor(colorKey ?? name); // key-derived soft {bg, fg}

  const iconModel = (sizePx: number, style: StyleRec, className: string, box: DisplayBox | null) =>
    ({
      variant: "icon",
      collection: iconCollection!,
      name: iconName!,
      sizePx,
      style,
      className,
      box,
    }) as const;

  // Emoji default to a *text* glyph, so the pixel size is expressed as a font size. `sizePx` carries
  // the same number for renderers that draw the emoji as an image instead (see `renderEmoji`), where
  // an em box isn't available to size against.
  const emojiModel = (sizePx: number, box: DisplayBox | null) =>
    ({
      variant: "emoji",
      emoji: emoji!,
      sizePx,
      style: { "font-size": px(sizePx), "line-height": "1" },
      box,
    }) as const;

  if (chip) {
    if (hasIcon) {
      return iconModel(
        size * 0.66,
        { color: proj.fg },
        "",
        centredBox(size, "9999px", { "background-color": proj.bg }),
      );
    }
    if (kind === "emoji" && emoji) {
      return emojiModel(
        size * 0.6,
        centredBox(size, "9999px", { "background-color": letterTone.bg }),
      );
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
export function styleToString(rec: StyleRec): string {
  return Object.entries(rec)
    .map(([k, v]) => `${k}: ${v}`)
    .join("; ");
}

/** Serialise a {@link StyleRec} to a React `style={}` object (camelCased keys, custom props kept). */
export function styleToReact(rec: StyleRec): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(rec)) {
    const key = k.startsWith("--") ? k : k.replace(/-([a-z])/g, (_, c: string) => c.toUpperCase());
    out[key] = v;
  }
  return out;
}
