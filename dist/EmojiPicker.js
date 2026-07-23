"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { loadEmoji } from "./_core/index.js";
import { useEffect, useMemo, useState } from "react";
import { textEmojiRenderer } from "./renderer.js";
// The grid cell's glyph size; matches the `text-xl` the text renderer used to carry.
const GRID_SIZE = 20;
/** The Emoji tab: lazy-loads the emoji dataset + search on first mount. */
export function EmojiPicker({ onSelect, renderEmoji = textEmojiRenderer }) {
    const [source, setSource] = useState(null);
    const [loadError, setLoadError] = useState(false);
    const [query, setQuery] = useState("");
    useEffect(() => {
        let alive = true;
        loadEmoji()
            .then((s) => alive && setSource(s))
            .catch(() => alive && setLoadError(true));
        return () => {
            alive = false;
        };
    }, []);
    const results = useMemo(() => (query.trim() && source ? source.search(query) : null), [query, source]);
    const grid = (items) => (_jsx("div", { className: "grid grid-cols-8 gap-0.5", children: items.map((e) => (_jsx("button", { type: "button", title: e.label, "aria-label": e.label, onClick: () => onSelect(e.emoji), className: "hover:bg-muted flex aspect-square items-center justify-center rounded leading-none", children: renderEmoji(e.emoji, {
                sizePx: GRID_SIZE,
                style: { fontSize: GRID_SIZE, lineHeight: 1 },
            }) }, e.emoji))) }));
    return (_jsxs("div", { className: "flex h-72 flex-col", children: [_jsx("div", { className: "p-2", children: _jsx("input", { value: query, onChange: (e) => setQuery(e.target.value), placeholder: "Search emoji\u2026", autoComplete: "off", spellCheck: false, className: "border-input bg-background focus-visible:ring-ring h-8 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none" }) }), _jsx("div", { className: "min-h-0 flex-1 overflow-y-auto px-2 pb-2", children: loadError ? (_jsx("p", { className: "text-muted-foreground p-4 text-center text-xs", children: "Couldn't load emoji." })) : !source ? (_jsx("p", { className: "text-muted-foreground p-4 text-center text-xs", children: "Loading emoji\u2026" })) : results ? (results.length === 0 ? (_jsxs("p", { className: "text-muted-foreground p-4 text-center text-xs", children: ["No emoji for \u201C", query.trim(), "\u201D."] })) : (grid(results))) : (source.byGroup.map((g) => g.items.length ? (_jsxs("div", { children: [_jsx("div", { className: "text-muted-foreground bg-background sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium", children: g.label }), grid(g.items)] }, g.id)) : null)) })] }));
}