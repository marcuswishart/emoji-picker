<script lang="ts">
  import { loadEmoji, type EmojiEntry, type EmojiSource } from '@marcuswishart/emoji-picker-core';

  import TextEmojiRenderer from './text-emoji-renderer.svelte';
  import type { EmojiRenderer } from './renderer';

  type Props = {
    onselect: (emoji: string) => void;
    /**
     * How to draw each emoji in the grid. Defaults to the platform's emoji font — pass the same
     * renderer you give `IconPicker` / `IconDisplay` so the grid matches the chosen glyph.
     */
    renderEmoji?: EmojiRenderer;
  };
  let { onselect, renderEmoji = TextEmojiRenderer }: Props = $props();

  // The grid cell's glyph size; matches the `text-xl` the text renderer used to carry.
  const GRID_SIZE = 20;

  let source = $state<EmojiSource | null>(null);
  let loadError = $state(false);
  let query = $state('');

  // Lazy-load the dataset + search index when the picker first mounts.
  $effect(() => {
    let alive = true;
    loadEmoji()
      .then((s) => {
        if (alive) source = s;
      })
      .catch(() => {
        if (alive) loadError = true;
      });
    return () => {
      alive = false;
    };
  });

  const results = $derived(query.trim() && source ? source.search(query) : null);
</script>

<div class="flex h-72 flex-col">
  <div class="p-2">
    <input
      bind:value={query}
      placeholder="Search emoji…"
      autocomplete="off"
      spellcheck={false}
      class="border-input bg-background focus-visible:ring-ring h-8 w-full rounded-md border px-3 text-sm focus-visible:ring-2 focus-visible:outline-none"
    />
  </div>

  <div class="min-h-0 flex-1 overflow-y-auto px-2 pb-2">
    {#if loadError}
      <p class="text-muted-foreground p-4 text-center text-xs">Couldn't load emoji.</p>
    {:else if !source}
      <p class="text-muted-foreground p-4 text-center text-xs">Loading emoji…</p>
    {:else if results}
      {#if results.length === 0}
        <p class="text-muted-foreground p-4 text-center text-xs">No emoji for “{query.trim()}”.</p>
      {:else}
        {@render grid(results)}
      {/if}
    {:else}
      {#each source.byGroup as g (g.id)}
        {#if g.items.length}
          <div
            class="text-muted-foreground bg-background sticky top-0 z-10 px-1 pt-2 pb-1 text-[11px] font-medium"
          >
            {g.label}
          </div>
          {@render grid(g.items)}
        {/if}
      {/each}
    {/if}
  </div>
</div>

{#snippet grid(items: EmojiEntry[])}
  <div class="grid grid-cols-8 gap-0.5">
    {#each items as e (e.emoji)}
      {@const E = renderEmoji}
      <button
        type="button"
        title={e.label}
        aria-label={e.label}
        onclick={() => onselect(e.emoji)}
        class="hover:bg-muted flex aspect-square items-center justify-center rounded leading-none"
      >
        <E emoji={e.emoji} sizePx={GRID_SIZE} style="font-size: {GRID_SIZE}px; line-height: 1" />
      </button>
    {/each}
  </div>
{/snippet}
