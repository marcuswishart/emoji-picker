<script lang="ts">
  import {
    ICON_COLORS,
    iconTone,
    lucideCollection,
    type IconCollection,
    type IconColor,
    type IconValue,
    type UploadedIcon,
  } from '@marcuswishart/emoji-picker-core';
  import { Popover, Tabs } from 'bits-ui';
  import Upload from '@lucide/svelte/icons/upload';

  import { cn } from './cn';
  import EmojiPicker from './EmojiPicker.svelte';
  import IconDisplay from './IconDisplay.svelte';
  import LucideRenderer from './lucide-renderer.svelte';
  import TextEmojiRenderer from './text-emoji-renderer.svelte';
  import type { EmojiRenderer, IconRenderer } from './renderer';

  type Props = {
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
     * Android); pass `IconifyEmojiRenderer` from the `/iconify` subpath to pin one style.
     */
    renderEmoji?: EmojiRenderer;
    /** The custom-icon library (uploaded SVGs / images) shown under the Custom tab. */
    assets?: UploadedIcon[];
    /**
     * Upload handler. When present, the Custom tab shows an upload control; the host stores the
     * file and resolves the persisted icon (auto-selected), or `null` to not select. Throwing
     * rejects the upload (message → `onerror`). Omit to hide uploads entirely.
     */
    onUpload?: (file: File) => Promise<UploadedIcon | null>;
    uploadAccept?: string;
    uploadLabel?: string;
    disabled?: boolean;
    onpick: (value: IconValue) => void;
    oncolor: (color: IconColor) => void;
    /** Upload error sink; defaults to `console.error`. */
    onerror?: (message: string) => void;
  };

  let {
    value,
    color,
    name = '',
    colorKey = null,
    size = 22,
    collections = [lucideCollection],
    renderIcon = LucideRenderer,
    renderEmoji = TextEmojiRenderer,
    assets = [],
    onUpload,
    uploadAccept = 'image/svg+xml,image/png,image/webp',
    uploadLabel = 'Upload SVG',
    disabled = false,
    onpick,
    oncolor,
    onerror,
  }: Props = $props();

  let open = $state(false);
  let iconQuery = $state('');
  // Empty = "not yet chosen"; `activeCollection` falls back to the first collection until the user
  // picks one from the switcher. (Avoids capturing a prop's initial value in `$state`.)
  let collectionId = $state('');
  let uploading = $state(false);

  const canUpload = $derived(!!onUpload);
  const activeCollection = $derived(
    collections.find((c) => c.id === collectionId) ?? collections[0] ?? lucideCollection,
  );
  const iconResults = $derived(iconQuery.trim() ? activeCollection.search(iconQuery) : null);

  const defaultTab = $derived(
    value.kind === 'emoji' ? 'emoji' : value.kind === 'svg' ? 'custom' : 'icon',
  );

  const kind = $derived(value.kind === 'none' ? null : value.kind);
  const iconCollection = $derived(value.kind === 'icon' ? value.collection : null);
  const iconName = $derived(value.kind === 'icon' ? value.name : null);
  const emoji = $derived(value.kind === 'emoji' ? value.emoji : null);
  const svgUrl = $derived(value.kind === 'svg' ? value.url : null);

  function choose(v: IconValue) {
    onpick(v);
    open = false;
  }
  function reportError(message: string) {
    if (onerror) onerror(message);
    else console.error('[emoji-picker]', message);
  }
  async function upload(file: File) {
    if (uploading || !onUpload) return;
    uploading = true;
    try {
      const up = await onUpload(file);
      if (up?.key && up.url) choose({ kind: 'svg', key: up.key, mimeType: up.mimeType, url: up.url });
    } catch (e) {
      reportError(e instanceof Error ? e.message : 'Upload failed');
    } finally {
      uploading = false;
    }
  }
</script>

<Popover.Root bind:open>
  <Popover.Trigger
    {disabled}
    class={cn(
      'hover:bg-muted/60 flex items-center justify-center rounded-md border transition-colors disabled:cursor-not-allowed disabled:opacity-60',
      'focus-visible:ring-ring focus-visible:ring-2 focus-visible:outline-none',
    )}
    style="width: {size + 16}px; height: {size + 16}px"
    aria-label="Change icon"
  >
    <IconDisplay
      {kind}
      {iconCollection}
      {iconName}
      {emoji}
      {svgUrl}
      {color}
      {name}
      {colorKey}
      {size}
      {renderIcon}
      {renderEmoji}
    />
  </Popover.Trigger>
  <Popover.Portal>
    <Popover.Content
      align="start"
      sideOffset={4}
      class="bg-popover text-popover-foreground z-50 w-80 rounded-md border p-0 shadow-md outline-none"
    >
      <!-- Preview of the current selection. -->
      <div class="flex items-center gap-2.5 border-b p-2.5">
        <IconDisplay
          {kind}
          {iconCollection}
          {iconName}
          {emoji}
          {svgUrl}
          {color}
          {name}
          {colorKey}
          size={28}
          {renderIcon}
          {renderEmoji}
        />
        <div class="min-w-0">
          <div class="truncate text-sm font-medium">{name || 'Preview'}</div>
          <div class="text-muted-foreground text-xs">
            {kind === 'emoji'
              ? 'Emoji'
              : kind === 'svg'
                ? 'Custom icon'
                : kind === 'icon'
                  ? 'Icon'
                  : 'Default letter'}
          </div>
        </div>
      </div>

      <Tabs.Root value={defaultTab}>
        <Tabs.List class="grid w-full grid-cols-3 border-b">
          {#each ['emoji', 'icon', 'custom'] as t (t)}
            <Tabs.Trigger
              value={t}
              class="data-[state=active]:border-foreground data-[state=active]:text-foreground text-muted-foreground border-b-2 border-transparent py-2 text-xs capitalize"
            >
              {t}
            </Tabs.Trigger>
          {/each}
        </Tabs.List>

        <!-- Emoji -->
        <Tabs.Content value="emoji">
          <EmojiPicker onselect={(e) => choose({ kind: 'emoji', emoji: e })} {renderEmoji} />
        </Tabs.Content>

        <!-- Icon -->
        <Tabs.Content value="icon">
          <div class="flex items-center gap-2 p-2.5 pb-0">
            <input
              bind:value={iconQuery}
              placeholder="Search icons…"
              autocomplete="off"
              spellcheck={false}
              class="border-input bg-background focus-visible:ring-ring h-8 min-w-0 flex-1 rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
            />
            {#if collections.length > 1}
              <select
                value={activeCollection.id}
                onchange={(e) => (collectionId = e.currentTarget.value)}
                class="border-input bg-background h-8 rounded-md border px-2 text-xs"
                aria-label="Icon set"
              >
                {#each collections as c (c.id)}
                  <option value={c.id}>{c.label}</option>
                {/each}
              </select>
            {/if}
          </div>
          <div class="h-64 overflow-y-auto p-2.5">
            {#if iconResults}
              {#if iconResults.length}
                {@render iconGrid(iconResults)}
              {:else}
                <p class="text-muted-foreground py-6 text-center text-xs">No icons match.</p>
              {/if}
            {:else}
              {#each activeCollection.sections as s (s.label)}
                <div
                  class="text-muted-foreground bg-popover sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium"
                >
                  {s.label}
                </div>
                {@render iconGrid(s.items)}
              {/each}
            {/if}
          </div>
          <!-- Colour swatches — only relevant to icons. -->
          <div class="flex flex-wrap items-center gap-1.5 border-t p-2.5">
            {#each ICON_COLORS as c (c)}
              <button
                type="button"
                title={c}
                aria-label={c}
                onclick={() => oncolor(c)}
                class={cn(
                  'size-5 rounded-full ring-offset-1 transition',
                  iconTone(c).bar,
                  color === c
                    ? 'ring-foreground ring-2'
                    : 'hover:ring-muted-foreground/40 hover:ring-2',
                )}
              ></button>
            {/each}
          </div>
        </Tabs.Content>

        <!-- Custom -->
        <Tabs.Content value="custom">
          <div class="h-72 overflow-y-auto p-2.5">
            {#if assets.length}
              <div class="grid grid-cols-6 gap-1.5">
                {#each assets as a (a.id)}
                  <button
                    type="button"
                    title={a.name}
                    aria-label={a.name}
                    disabled={!a.url || !a.key}
                    onclick={() =>
                      a.url &&
                      a.key &&
                      choose({ kind: 'svg', key: a.key, mimeType: a.mimeType, url: a.url })}
                    class="hover:bg-muted flex aspect-square items-center justify-center rounded border p-1"
                  >
                    {#if a.url}
                      <img src={a.url} alt={a.name} class="size-full object-contain" />
                    {/if}
                  </button>
                {/each}
              </div>
            {:else}
              <p class="text-muted-foreground py-6 text-center text-xs">
                No uploaded icons yet{canUpload ? ' — upload one below.' : '.'}
              </p>
            {/if}
          </div>
          {#if canUpload}
            <div class="border-t p-2.5">
              <label
                class={cn(
                  'border-input hover:bg-muted flex cursor-pointer items-center justify-center gap-1.5 rounded-md border border-dashed py-2 text-xs',
                  uploading && 'pointer-events-none opacity-60',
                )}
              >
                <Upload class="size-3.5" />
                {uploading ? 'Uploading…' : uploadLabel}
                <input
                  type="file"
                  accept={uploadAccept}
                  class="hidden"
                  onchange={(e) => {
                    const f = e.currentTarget.files?.[0];
                    if (f) upload(f);
                    e.currentTarget.value = '';
                  }}
                />
              </label>
            </div>
          {/if}
        </Tabs.Content>
      </Tabs.Root>

      <!-- Reset to the default coloured-letter glyph. -->
      <div class="border-t p-2">
        <button
          type="button"
          onclick={() => choose({ kind: 'none' })}
          disabled={!kind}
          class="hover:bg-muted flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-xs disabled:pointer-events-none disabled:opacity-50"
        >
          <IconDisplay kind={null} {color} {name} {colorKey} size={18} />
          <span>Reset to default letter</span>
        </button>
      </div>
    </Popover.Content>
  </Popover.Portal>
</Popover.Root>

{#snippet iconGrid(items: { name: string; keywords?: readonly string[] }[])}
  <div class="grid grid-cols-7 gap-1">
    {#each items as it (it.name)}
      <button
        type="button"
        title={it.name}
        aria-label={it.name}
        onclick={() => choose({ kind: 'icon', collection: activeCollection.id, name: it.name })}
        class={cn(
          'flex aspect-square items-center justify-center rounded',
          kind === 'icon' && iconName === it.name && iconCollection === activeCollection.id
            ? 'bg-muted ring-foreground/30 ring-1'
            : 'hover:bg-muted',
        )}
      >
        <IconDisplay
          kind="icon"
          iconCollection={activeCollection.id}
          iconName={it.name}
          {color}
          size={18}
          {renderIcon}
        />
      </button>
    {/each}
  </div>
{/snippet}
