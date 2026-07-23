"use client";

import {
  ICON_COLORS,
  iconTone,
  lucideCollection,
  type IconCollection,
  type IconColor,
  type IconValue,
  type UploadedIcon,
} from "@marcuswishart/emoji-picker-core";
import * as Popover from "@radix-ui/react-popover";
import * as Tabs from "@radix-ui/react-tabs";
import { Upload } from "lucide-react";
import { useMemo, useState } from "react";

import { cn } from "./cn.js";
import { EmojiPicker } from "./EmojiPicker.js";
import { IconDisplay } from "./IconDisplay.js";
import { lucideRenderer } from "./lucide.js";
import { textEmojiRenderer, type EmojiRenderer, type IconRenderer } from "./renderer.js";

export type IconPickerProps = {
  /** The current selection (drives the trigger + preview). */
  value: IconValue;
  color: IconColor;
  name?: string;
  /** Stable id for the default-letter colour (prefer an entity id so it survives renames). */
  colorKey?: string | null;
  size?: number;
  /** Icon sets shown under the Icon tab. Defaults to the built-in Lucide collection. */
  collections?: IconCollection[];
  /** How to render a named icon. Defaults to the Lucide renderer. */
  renderIcon?: IconRenderer;
  /**
   * How to render a chosen emoji — in the trigger, the preview *and* the Emoji tab's grid.
   * Defaults to the platform's emoji font (so the artwork differs across macOS / Windows /
   * Android); pass `iconifyEmojiRenderer()` from the `/iconify` subpath to pin one style.
   */
  renderEmoji?: EmojiRenderer;
  /** The custom-icon library (uploaded SVGs / images) shown under the Custom tab. */
  assets?: UploadedIcon[];
  /**
   * Upload handler. When present, the Custom tab shows an upload control; the host stores the file
   * and resolves the persisted icon (auto-selected), or `null` to not select. Throwing rejects the
   * upload (the message goes to `onError`). Omit to hide uploads entirely.
   */
  onUpload?: (file: File) => Promise<UploadedIcon | null>;
  uploadAccept?: string;
  uploadLabel?: string;
  disabled?: boolean;
  onPick: (value: IconValue) => void;
  onColor: (color: IconColor) => void;
  /** Upload error sink; defaults to `console.error`. */
  onError?: (message: string) => void;
};

const DEFAULT_COLLECTIONS = [lucideCollection];

export function IconPicker({
  value,
  color,
  name = "",
  colorKey = null,
  size = 22,
  collections = DEFAULT_COLLECTIONS,
  renderIcon = lucideRenderer,
  renderEmoji = textEmojiRenderer,
  assets = [],
  onUpload,
  uploadAccept = "image/svg+xml,image/png,image/webp",
  uploadLabel = "Upload SVG",
  disabled = false,
  onPick,
  onColor,
  onError,
}: IconPickerProps) {
  const [open, setOpen] = useState(false);
  const [iconQuery, setIconQuery] = useState("");
  const [collectionId, setCollectionId] = useState(collections[0]?.id ?? lucideCollection.id);
  const [uploading, setUploading] = useState(false);

  const canUpload = !!onUpload;
  const activeCollection = useMemo(
    () => collections.find((c) => c.id === collectionId) ?? collections[0] ?? lucideCollection,
    [collections, collectionId],
  );
  const iconResults = useMemo(
    () => (iconQuery.trim() ? activeCollection.search(iconQuery) : null),
    [iconQuery, activeCollection],
  );

  const defaultTab = value.kind === "emoji" ? "emoji" : value.kind === "svg" ? "custom" : "icon";

  const kind = value.kind === "none" ? null : value.kind;
  const iconCollection = value.kind === "icon" ? value.collection : null;
  const iconName = value.kind === "icon" ? value.name : null;
  const emoji = value.kind === "emoji" ? value.emoji : null;
  const svgUrl = value.kind === "svg" ? value.url : null;

  function choose(v: IconValue) {
    onPick(v);
    setOpen(false);
  }
  function reportError(message: string) {
    if (onError) onError(message);
    else console.error("[emoji-picker]", message);
  }
  async function upload(file: File) {
    if (uploading || !onUpload) return;
    setUploading(true);
    try {
      const up = await onUpload(file);
      if (up?.key && up.url)
        choose({ kind: "svg", key: up.key, mimeType: up.mimeType, url: up.url });
    } catch (e) {
      reportError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  const display = {
    color,
    name,
    colorKey,
    iconCollection,
    iconName,
    emoji,
    svgUrl,
    renderIcon,
    renderEmoji,
  };

  const iconGrid = (items: { name: string; keywords?: readonly string[] }[]) => (
    <div className="grid grid-cols-7 gap-1">
      {items.map((it) => {
        const selected =
          kind === "icon" && iconName === it.name && iconCollection === activeCollection.id;
        return (
          <button
            key={it.name}
            type="button"
            title={it.name}
            aria-label={it.name}
            onClick={() => choose({ kind: "icon", collection: activeCollection.id, name: it.name })}
            className={cn(
              "flex aspect-square items-center justify-center rounded",
              selected ? "bg-muted ring-foreground/30 ring-1" : "hover:bg-muted",
            )}
          >
            <IconDisplay
              kind="icon"
              iconCollection={activeCollection.id}
              iconName={it.name}
              color={color}
              size={18}
              renderIcon={renderIcon}
            />
          </button>
        );
      })}
    </div>
  );

  return (
    <Popover.Root open={open} onOpenChange={setOpen}>
      <Popover.Trigger
        disabled={disabled}
        aria-label="Change icon"
        className={cn(
          "hover:bg-muted/60 flex items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-60",
          "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none",
        )}
        style={{ width: size + 16, height: size + 16 }}
      >
        <IconDisplay kind={kind} {...display} size={size} />
      </Popover.Trigger>
      <Popover.Portal>
        <Popover.Content
          align="start"
          sideOffset={4}
          className="bg-popover text-popover-foreground z-50 w-80 rounded-md border p-0 shadow-md outline-none"
        >
          {/* Preview of the current selection. */}
          <div className="flex items-center gap-2.5 border-b p-2.5">
            <IconDisplay kind={kind} {...display} size={28} />
            <div className="min-w-0">
              <div className="truncate text-sm font-medium">{name || "Preview"}</div>
              <div className="text-muted-foreground text-xs">
                {kind === "emoji"
                  ? "Emoji"
                  : kind === "svg"
                    ? "Custom icon"
                    : kind === "icon"
                      ? "Icon"
                      : "Default letter"}
              </div>
            </div>
          </div>

          <Tabs.Root defaultValue={defaultTab}>
            <Tabs.List className="grid w-full grid-cols-3 border-b">
              {(["emoji", "icon", "custom"] as const).map((t) => (
                <Tabs.Trigger
                  key={t}
                  value={t}
                  className="data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground border-b-2 border-transparent py-2 text-xs capitalize"
                >
                  {t}
                </Tabs.Trigger>
              ))}
            </Tabs.List>

            {/* Emoji */}
            <Tabs.Content value="emoji">
              <EmojiPicker
                onSelect={(e) => choose({ kind: "emoji", emoji: e })}
                renderEmoji={renderEmoji}
              />
            </Tabs.Content>

            {/* Icon */}
            <Tabs.Content value="icon">
              <div className="flex items-center gap-2 p-2.5 pb-0">
                <input
                  value={iconQuery}
                  onChange={(e) => setIconQuery(e.target.value)}
                  placeholder="Search icons…"
                  autoComplete="off"
                  spellCheck={false}
                  className="border-input bg-background focus-visible:ring-ring h-8 min-w-0 flex-1 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
                />
                {collections.length > 1 && (
                  <select
                    value={activeCollection.id}
                    onChange={(e) => setCollectionId(e.target.value)}
                    className="border-input bg-background h-8 rounded-md border px-2 text-xs"
                    aria-label="Icon set"
                  >
                    {collections.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="h-64 overflow-y-auto p-2.5">
                {iconResults ? (
                  iconResults.length ? (
                    iconGrid(iconResults)
                  ) : (
                    <p className="text-muted-foreground py-6 text-center text-xs">
                      No icons match.
                    </p>
                  )
                ) : (
                  activeCollection.sections.map((s) => (
                    <div key={s.label}>
                      <div className="text-muted-foreground bg-popover sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium">
                        {s.label}
                      </div>
                      {iconGrid(s.items)}
                    </div>
                  ))
                )}
              </div>
              {/* Colour swatches — only relevant to icons. */}
              <div className="flex flex-wrap items-center gap-1.5 border-t p-2.5">
                {ICON_COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    title={c}
                    aria-label={c}
                    onClick={() => onColor(c)}
                    className={cn(
                      "size-5 rounded-full ring-offset-1 transition",
                      iconTone(c).bar,
                      color === c
                        ? "ring-foreground ring-2"
                        : "hover:ring-muted-foreground/40 hover:ring-2",
                    )}
                  />
                ))}
              </div>
            </Tabs.Content>

            {/* Custom */}
            <Tabs.Content value="custom">
              <div className="h-72 overflow-y-auto p-2.5">
                {assets.length ? (
                  <div className="grid grid-cols-6 gap-1.5">
                    {assets.map((a) => (
                      <button
                        key={a.id}
                        type="button"
                        title={a.name}
                        aria-label={a.name}
                        disabled={!a.url || !a.key}
                        onClick={() =>
                          a.url &&
                          a.key &&
                          choose({ kind: "svg", key: a.key, mimeType: a.mimeType, url: a.url })
                        }
                        className="hover:bg-muted flex aspect-square items-center justify-center rounded border p-1"
                      >
                        {a.url && (
                          <img src={a.url} alt={a.name} className="size-full object-contain" />
                        )}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="text-muted-foreground py-6 text-center text-xs">
                    No uploaded icons yet{canUpload ? " — upload one below." : "."}
                  </p>
                )}
              </div>
              {canUpload && (
                <div className="border-t p-2.5">
                  <label
                    className={cn(
                      "border-input hover:bg-muted flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed py-2 text-xs",
                      uploading && "pointer-events-none opacity-60",
                    )}
                  >
                    <Upload className="size-3.5" />
                    {uploading ? "Uploading…" : uploadLabel}
                    <input
                      type="file"
                      accept={uploadAccept}
                      className="hidden"
                      onChange={(e) => {
                        const f = e.currentTarget.files?.[0];
                        if (f) upload(f);
                        e.currentTarget.value = "";
                      }}
                    />
                  </label>
                </div>
              )}
            </Tabs.Content>
          </Tabs.Root>

          {/* Reset to the default coloured-letter glyph. */}
          <div className="border-t p-2">
            <button
              type="button"
              onClick={() => choose({ kind: "none" })}
              disabled={!kind}
              className="hover:bg-muted flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs disabled:pointer-events-none disabled:opacity-50"
            >
              <IconDisplay kind={null} color={color} name={name} colorKey={colorKey} size={18} />
              <span>Reset to default letter</span>
            </button>
          </div>
        </Popover.Content>
      </Popover.Portal>
    </Popover.Root>
  );
}
