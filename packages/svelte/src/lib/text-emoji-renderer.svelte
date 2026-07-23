<script lang="ts">
  // The default emoji renderer: the character as text, rendered in the platform's emoji font.
  import type { EmojiRendererProps } from './renderer';

  let { emoji, class: className, style }: EmojiRendererProps = $props();
</script>

<span class={className} {style}>{emoji}</span>
