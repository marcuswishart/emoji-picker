<script lang="ts">
  // Render-only glyph for a chosen icon (named icon / emoji / uploaded SVG / coloured-letter
  // fallback), with optional `chip` and `stamp` variants for coloured surfaces. All of the
  // branching lives in the framework-agnostic `iconDisplayModel`; this is just the Svelte view.
  import { iconDisplayModel, styleToString, type IconDisplayInput } from '@marcuswishart/emoji-picker-core';

  import LucideRenderer from './lucide-renderer.svelte';
  import TextEmojiRenderer from './text-emoji-renderer.svelte';
  import type { EmojiRenderer, IconRenderer } from './renderer';

  type Props = IconDisplayInput & {
    /** How to render a named icon. Defaults to the Lucide renderer. */
    renderIcon?: IconRenderer;
    /** How to render a chosen emoji. Defaults to the platform's emoji font. */
    renderEmoji?: EmojiRenderer;
  };

  let { renderIcon = LucideRenderer, renderEmoji = TextEmojiRenderer, ...input }: Props = $props();
  const m = $derived(iconDisplayModel(input));
</script>

{#snippet glyph()}
  {#if m.variant === 'icon'}
    {@const R = renderIcon}
    <R
      collection={m.collection}
      name={m.name}
      sizePx={m.sizePx}
      class={m.className}
      style={styleToString(m.style)}
    />
  {:else if m.variant === 'emoji'}
    {@const E = renderEmoji}
    <E emoji={m.emoji} sizePx={m.sizePx} style={styleToString(m.style)} />
  {:else if m.variant === 'svg'}
    <img src={m.url} alt="" style={styleToString(m.style)} />
  {:else if m.box}
    {m.letter}
  {:else}
    <span style={styleToString(m.style)}>{m.letter}</span>
  {/if}
{/snippet}

{#if m.box}
  <span style={styleToString(m.box.style)}>{@render glyph()}</span>
{:else}
  {@render glyph()}
{/if}
