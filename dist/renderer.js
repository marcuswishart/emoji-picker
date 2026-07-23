import { jsx as _jsx } from "react/jsx-runtime";
/**
 * Route to a different renderer per collection id, with an optional fallback — e.g.
 * `byCollection({ lucide: lucideRenderer }, iconifyRenderer)` renders Lucide icons from the
 * tree-shaken package and everything else through Iconify.
 */
export function byCollection(map, fallback) {
    return (icon, opts) => (map[icon.collection] ?? fallback)?.(icon, opts) ?? null;
}
/** The default emoji renderer: the character as text, rendered in the platform's emoji font. */
export const textEmojiRenderer = (emoji, { className, style }) => (_jsx("span", { className: className, style: style, children: emoji }));