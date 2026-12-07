<!-- web/src/components/GuildLandingShell.svelte -->
<!-- The bare /guild page's island (GuildRoute.astro's landing build): the landing in the guild
     views' frame, server-rendered whole so a crawler reads the lookup and the guild lists. Its own
     island rather than a GuildShell branch, so the guild page's entry never carries the landing and
     its directory, and the landing never carries the guild page (check-island-size.mjs). -->
<script lang="ts">
  import GuildLanding from './GuildLanding.svelte';
  import GuildViewFrame from './guild/GuildViewFrame.svelte';
</script>

<GuildViewFrame>
  <GuildLanding />
</GuildViewFrame>
