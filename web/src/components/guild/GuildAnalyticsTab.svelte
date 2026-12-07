<!-- web/src/components/guild/GuildAnalyticsTab.svelte -->
<!-- The Analytics tab's read (lib/guild/analytics.ts) around GuildAnalytics: a skeleton while it
     loads, the shared LoadError with a retry when it fails. -->
<script lang="ts">
  import { fetchGuildAnalytics, type GuildAnalytics as Analytics } from '../../lib/guild/analytics';
  import GuildAnalytics from './GuildAnalytics.svelte';
  import LoadError from '../ui/LoadError.svelte';
  import Skeleton from '../ui/Skeleton.svelte';

  let { guildId, guildPath }: { guildId: number; guildPath: string } = $props();

  const LOAD_ERROR = 'Could not load the analytics just now.';

  let analytics = $state<Analytics | null>(null);
  let failed = $state(false);

  async function load(id: number): Promise<void> {
    failed = false;
    try {
      analytics = await fetchGuildAnalytics(id);
    } catch {
      failed = true;
    }
  }

  $effect(() => {
    void load(guildId);
  });
</script>

{#if analytics !== null}
  <GuildAnalytics {analytics} {guildPath} />
{:else if failed}
  <LoadError message={LOAD_ERROR} testid="guild-analytics-error" onRetry={() => void load(guildId)} />
{:else}
  <Skeleton lines={6} minHeight="min-h-[360px]" testid="guild-analytics-skeleton" />
{/if}
