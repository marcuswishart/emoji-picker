<script lang="ts">
  // Renders icons through Iconify (`@iconify/svelte`) — one renderer covering every Iconify set:
  // Lucide (`lucide`), Remix (`ri`), Material Design (`mdi`), Phosphor (`ph`), and 200k+ more.
  // Import from the `/iconify` subpath so `@iconify/svelte` stays an optional peer.
  import Icon from '@iconify/svelte';

  import type { IconRendererProps } from './renderer';

  let { collection, name, sizePx, class: className, style }: IconRendererProps = $props();
</script>

<Icon icon={`${collection}:${name}`} width={sizePx} height={sizePx} class={className} {style} />
