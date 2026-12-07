<!-- web/src/components/guild/GuildViewFrame.svelte -->
<!-- The frame every guild island draws its view in (GuildShell's views and the /guild landing's own
     island): one screen tall from the first paint (the server's markup), so the footer starts below
     the fold and no view's growth moves it into or out of the viewport, with main's own gap. It also
     makes the view follow the header selector (character-selector/follow-page.ts): your guild moves
     to the new character's, a guild you looked up stays. The work loads on the first choice. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { onCurrentCharacterSwitch } from '../../lib/current-character-events';
  import { GUILD_VIEW_MIN } from '../../lib/guild/raid-layout';

  let { children }: { children: Snippet } = $props();

  $effect(() =>
    onCurrentCharacterSwitch((change) => {
      void import('../../lib/character-selector/follow-page-run').then(({ followGuildPage }) =>
        followGuildPage(change),
      );
    }),
  );
</script>

<div class="flex flex-col gap-[22px] md:gap-8 {GUILD_VIEW_MIN}" data-testid="guild-view">
  {@render children()}
</div>
