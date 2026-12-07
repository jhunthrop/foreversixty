<!-- web/src/components/guild/GuildJoinedBlock.svelte -->
<!-- The invite's joined state (spec 2026-10-27 §6.3): the joined sentence, then `Open the guild`.
     The live region is mounted with the block. Focus moves to the sentence because the join button
     it replaces has just unmounted. -->
<script lang="ts">
  import { guildJoinCopy } from '../../lib/guild/copy';
  import Button from '../ui/Button.svelte';

  let { openHref }: { openHref: string } = $props();

  let joinedEl = $state<HTMLElement | null>(null);
  $effect(() => {
    joinedEl?.focus();
  });
</script>

<div role="status" class="flex flex-col gap-4">
  <p bind:this={joinedEl} tabindex="-1" class="text-text text-[14px]" data-testid="guild-join-joined">
    {guildJoinCopy.joined}
  </p>
</div>
<Button href={openHref} testid="guild-join-open">{guildJoinCopy.openGuild}</Button>
