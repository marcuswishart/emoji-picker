"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { ICON_COLORS, iconTone, lucideCollection, } from "./_core/index.js";
import * as Popover from "@radix-ui/react-popover";
import * as Tabs from "@radix-ui/react-tabs";
import { Upload } from "lucide-react";
import { useMemo, useState } from "react";
import { cn } from "./cn.js";
import { EmojiPicker } from "./EmojiPicker.js";
import { IconDisplay } from "./IconDisplay.js";
import { lucideRenderer } from "./lucide.js";
import { textEmojiRenderer } from "./renderer.js";
const DEFAULT_COLLECTIONS = [lucideCollection];
export function IconPicker({ value, color, name = "", colorKey = null, size = 22, collections = DEFAULT_COLLECTIONS, renderIcon = lucideRenderer, renderEmoji = textEmojiRenderer, assets = [], onUpload, uploadAccept = "image/svg+xml,image/png,image/webp", uploadLabel = "Upload SVG", disabled = false, onPick, onColor, onError, }) {
    const [open, setOpen] = useState(false);
    const [iconQuery, setIconQuery] = useState("");
    const [collectionId, setCollectionId] = useState(collections[0]?.id ?? lucideCollection.id);
    const [uploading, setUploading] = useState(false);
    const canUpload = !!onUpload;
    const activeCollection = useMemo(() => collections.find((c) => c.id === collectionId) ?? collections[0] ?? lucideCollection, [collections, collectionId]);
    const iconResults = useMemo(() => (iconQuery.trim() ? activeCollection.search(iconQuery) : null), [iconQuery, activeCollection]);
    const defaultTab = value.kind === "emoji" ? "emoji" : value.kind === "svg" ? "custom" : "icon";
    const kind = value.kind === "none" ? null : value.kind;
    const iconCollection = value.kind === "icon" ? value.collection : null;
    const iconName = value.kind === "icon" ? value.name : null;
    const emoji = value.kind === "emoji" ? value.emoji : null;
    const svgUrl = value.kind === "svg" ? value.url : null;
    function choose(v) {
        onPick(v);
        setOpen(false);
    }
    function reportError(message) {
        if (onError)
            onError(message);
        else
            console.error("[emoji-picker]", message);
    }
    async function upload(file) {
        if (uploading || !onUpload)
            return;
        setUploading(true);
        try {
            const up = await onUpload(file);
            if (up?.key && up.url)
                choose({ kind: "svg", key: up.key, mimeType: up.mimeType, url: up.url });
        }
        catch (e) {
            reportError(e instanceof Error ? e.message : "Upload failed");
        }
        finally {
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
    const iconGrid = (items) => (_jsx("div", { className: "grid grid-cols-7 gap-1", children: items.map((it) => {
            const selected = kind === "icon" && iconName === it.name && iconCollection === activeCollection.id;
            return (_jsx("button", { type: "button", title: it.name, "aria-label": it.name, onClick: () => choose({ kind: "icon", collection: activeCollection.id, name: it.name }), className: cn("flex aspect-square items-center justify-center rounded", selected ? "bg-muted ring-foreground/30 ring-1" : "hover:bg-muted"), children: _jsx(IconDisplay, { kind: "icon", iconCollection: activeCollection.id, iconName: it.name, color: color, size: 18, renderIcon: renderIcon }) }, it.name));
        }) }));
    return (_jsxs(Popover.Root, { open: open, onOpenChange: setOpen, children: [_jsx(Popover.Trigger, { disabled: disabled, "aria-label": "Change icon", className: cn("hover:bg-muted/60 flex items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-60", "focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none"), style: { width: size + 16, height: size + 16 }, children: _jsx(IconDisplay, { kind: kind, ...display, size: size }) }), _jsx(Popover.Portal, { children: _jsxs(Popover.Content, { align: "start", sideOffset: 4, className: "bg-popover text-popover-foreground z-50 w-80 rounded-md border p-0 shadow-md outline-none", children: [_jsxs("div", { className: "flex items-center gap-2.5 border-b p-2.5", children: [_jsx(IconDisplay, { kind: kind, ...display, size: 28 }), _jsxs("div", { className: "min-w-0", children: [_jsx("div", { className: "truncate text-sm font-medium", children: name || "Preview" }), _jsx("div", { className: "text-muted-foreground text-xs", children: kind === "emoji"
                                                ? "Emoji"
                                                : kind === "svg"
                                                    ? "Custom icon"
                                                    : kind === "icon"
                                                        ? "Icon"
                                                        : "Default letter" })] })] }), _jsxs(Tabs.Root, { defaultValue: defaultTab, children: [_jsx(Tabs.List, { className: "grid w-full grid-cols-3 border-b", children: ["emoji", "icon", "custom"].map((t) => (_jsx(Tabs.Trigger, { value: t, className: "data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground border-b-2 border-transparent py-2 text-xs capitalize", children: t }, t))) }), _jsx(Tabs.Content, { value: "emoji", children: _jsx(EmojiPicker, { onSelect: (e) => choose({ kind: "emoji", emoji: e }), renderEmoji: renderEmoji }) }), _jsxs(Tabs.Content, { value: "icon", children: [_jsxs("div", { className: "flex items-center gap-2 p-2.5 pb-0", children: [_jsx("input", { value: iconQuery, onChange: (e) => setIconQuery(e.target.value), placeholder: "Search icons\u2026", autoComplete: "off", spellCheck: false, className: "border-input bg-background focus-visible:ring-ring h-8 min-w-0 flex-1 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none" }), collections.length > 1 && (_jsx("select", { value: activeCollection.id, onChange: (e) => setCollectionId(e.target.value), className: "border-input bg-background h-8 rounded-md border px-2 text-xs", "aria-label": "Icon set", children: collections.map((c) => (_jsx("option", { value: c.id, children: c.label }, c.id))) }))] }), _jsx("div", { className: "h-64 overflow-y-auto p-2.5", children: iconResults ? (iconResults.length ? (iconGrid(iconResults)) : (_jsx("p", { className: "text-muted-foreground py-6 text-center text-xs", children: "No icons match." }))) : (activeCollection.sections.map((s) => (_jsxs("div", { children: [_jsx("div", { className: "text-muted-foreground bg-popover sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium", children: s.label }), iconGrid(s.items)] }, s.label)))) }), _jsx("div", { className: "flex flex-wrap items-center gap-1.5 border-t p-2.5", children: ICON_COLORS.map((c) => (_jsx("button", { type: "button", title: c, "aria-label": c, onClick: () => onColor(c), className: cn("size-5 rounded-full ring-offset-1 transition", iconTone(c).bar, color === c
                                                    ? "ring-foreground ring-2"
                                                    : "hover:ring-muted-foreground/40 hover:ring-2") }, c))) })] }), _jsxs(Tabs.Content, { value: "custom", children: [_jsx("div", { className: "h-72 overflow-y-auto p-2.5", children: assets.length ? (_jsx("div", { className: "grid grid-cols-6 gap-1.5", children: assets.map((a) => (_jsx("button", { type: "button", title: a.name, "aria-label": a.name, disabled: !a.url || !a.key, onClick: () => a.url &&
                                                        a.key &&
                                                        choose({ kind: "svg", key: a.key, mimeType: a.mimeType, url: a.url }), className: "hover:bg-muted flex aspect-square items-center justify-center rounded border p-1", children: a.url && (_jsx("img", { src: a.url, alt: a.name, className: "size-full object-contain" })) }, a.id))) })) : (_jsxs("p", { className: "text-muted-foreground py-6 text-center text-xs", children: ["No uploaded icons yet", canUpload ? " — upload one below." : "."] })) }), canUpload && (_jsx("div", { className: "border-t p-2.5", children: _jsxs("label", { className: cn("border-input hover:bg-muted flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed py-2 text-xs", uploading && "pointer-events-none opacity-60"), children: [_jsx(Upload, { className: "size-3.5" }), uploading ? "Uploading…" : uploadLabel, _jsx("input", { type: "file", accept: uploadAccept, className: "hidden", onChange: (e) => {
                                                            const f = e.currentTarget.files?.[0];
                                                            if (f)
                                                                upload(f);
                                                            e.currentTarget.value = "";
                                                        } })] }) }))] })] }), _jsx("div", { className: "border-t p-2", children: _jsxs("button", { type: "button", onClick: () => choose({ kind: "none" }), disabled: !kind, className: "hover:bg-muted flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs disabled:pointer-events-none disabled:opacity-50", children: [_jsx(IconDisplay, { kind: null, color: color, name: name, colorKey: colorKey, size: 18 }), _jsx("span", { children: "Reset to default letter" })] }) })] }) })] }));
}