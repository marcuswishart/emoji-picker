"use client";

import { loadEmoji, type EmojiEntry, type EmojiSource } from "@marcuswishart/emoji-picker-core";
import { useEffect, useMemo, useState } from "react";

import { textEmojiRenderer, type EmojiRenderer } from "./renderer.js";

export type EmojiPickerProps = {
  onSelect: (emoji: string) => void;
  /**
   * How to draw each emoji in the grid. Defaults to the platform's emoji font — pass the same
   * renderer you give `IconPicker` / `IconDisplay` so the grid matches the chosen glyph.
   */
  renderEmoji?: EmojiRenderer;
};

// The grid cell's glyph size; matches the `text-xl` the text renderer used to carry.
const GRID_SIZE = 20;

/** The Emoji tab: lazy-loads the emoji dataset + search on first mount. */
export function EmojiPicker({ onSelect, renderEmoji = textEmojiRenderer }: EmojiPickerProps) {
  const [source, setSource] = useState<EmojiSource | null>(null);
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

  const results = useMemo(
    () => (query.trim() && source ? source.search(query) : null),
    [query, source],
  );

  const grid = (items: EmojiEntry[]) => (
    <div className="grid grid-cols-8 gap-0.5">
      {items.map((e) => (
        <button
          key={e.emoji}
          type="button"
          title={e.label}
          aria-label={e.label}
          onClick={() => onSelect(e.emoji)}
          className="hover:bg-muted flex aspect-square items-center justify-center rounded leading-none"
        >
          {renderEmoji(e.emoji, {
            sizePx: GRID_SIZE,
            style: { fontSize: GRID_SIZE, lineHeight: 1 },
          })}
        </button>
      ))}
    </div>
  );

  return (
    <div className="flex h-72 flex-col">
      <div className="p-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search emoji…"
          autoComplete="off"
          spellCheck={false}
          className="border-input bg-background focus-visible:ring-ring h-8 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
        />
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
        {loadError ? (
          <p className="text-muted-foreground p-4 text-center text-xs">Couldn't load emoji.</p>
        ) : !source ? (
          <p className="text-muted-foreground p-4 text-center text-xs">Loading emoji…</p>
        ) : results ? (
          results.length === 0 ? (
            <p className="text-muted-foreground p-4 text-center text-xs">
              No emoji for “{query.trim()}”.
            </p>
          ) : (
            grid(results)
          )
        ) : (
          source.byGroup.map((g) =>
            g.items.length ? (
              <div key={g.id}>
                <div className="text-muted-foreground bg-background sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium">
                  {g.label}
                </div>
                {grid(g.items)}
              </div>
            ) : null,
          )
        )}
      </div>
    </div>
  );
}
