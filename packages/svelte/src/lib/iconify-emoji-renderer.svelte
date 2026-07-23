<script lang="ts">
  // Draws emoji as icons from an Iconify emoji set instead of as text, so the artwork is identical
  // on every platform — no more Apple Color Emoji on the designer's Mac and Segoe on the user's
  // Windows box (and no glyphs overshooting their em box, which is what the text path does on
  // Apple). Import from the `/iconify` subpath so `@iconify/svelte` stays an optional peer.
  //
  // `collection` is any Iconify emoji set whose names follow the Unicode/CLDR convention —
  // `twemoji` (the default) and `openmoji` both resolve every emoji this package lists. Any emoji
  // the set turns out not to have (a set that names things differently, or one that trails Unicode)
  // stays a text glyph rather than becoming an empty box.
  import { loadEmoji, loadedEmoji } from '@marcuswishart/emoji-picker-core';
  import Icon, { iconLoaded, loadIcon } from '@iconify/svelte';

  import type { EmojiRendererProps } from './renderer';

  let {
    emoji,
    sizePx,
    class: className,
    style,
    collection = 'twemoji',
  }: EmojiRendererProps & { collection?: string } = $props();

  // Best-effort synchronous answer: the dataset is already loaded *and* the icon is already
  // available. Anything less resolves in the effect below.
  function peekIcon(e: string, set: string): string | null {
    const name = loadedEmoji()?.iconName(e);
    if (!name) return null;
    const id = `${set}:${name}`;
    return iconLoaded(id) ? id : null;
  }

  // Two things can go missing, and both have to be checked before we commit to `<Icon>` — it draws
  // an *empty span* for an icon it can't find, which is a far worse failure than the wrong emoji
  // font. The dataset that maps glyph → name loads lazily; and an emoji set always trails Unicode,
  // so a recent emoji (🫩) has a perfectly good name that `twemoji` simply doesn't ship. `resolved`
  // is keyed by glyph so a prop change can't briefly show the previous emoji's icon.
  let resolved = $state<{ emoji: string; id: string | null } | null>(null);
  const id = $derived(
    peekIcon(emoji, collection) ?? (resolved?.emoji === emoji ? resolved.id : null),
  );

  $effect(() => {
    const e = emoji;
    const set = collection;
    if (peekIcon(e, set)) return;
    let alive = true;
    void (async () => {
      try {
        const name = (loadedEmoji() ?? (await loadEmoji())).iconName(e);
        if (!alive || !name) return;
        const next = `${set}:${name}`;
        await loadIcon(next);
        if (alive) resolved = { emoji: e, id: next };
      } catch {
        // Dataset failed to load, or the set has no icon for this emoji — keep the text glyph.
      }
    })();
    return () => {
      alive = false;
    };
  });
</script>

{#if id}
  <Icon icon={id} width={sizePx} height={sizePx} class={className} {style} role="img" aria-label={emoji} />
{:else}
  <!-- Still resolving, or the set has nothing for this glyph — the character is always renderable. -->
  <span class={className} {style}>{emoji}</span>
{/if}
