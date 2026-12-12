<!-- web/src/components/report/RatingPanel.svelte -->
<!-- The Summary rail's Performance rating (logs spec 2026-11-07 6.2): a Row per rated player,
     the crest, the name in its class colour and the score as "70 of 100", with the Rating tab ›
     link. A boss pull's only: the report shows no rating panel on trash (directions b1). A fight
     nobody could be rated on has no rating panel: where the rankings counted each spec's kills it is
     Kills logged (the crest, the spec, a meter and "5 of 20 kills"), else nothing. The ratings come
     from the page's fetch when it hands one over (docs/superpowers/plans/2026-09-21-rating-web.md
     Ruling 8), else the panel's own. -->
<script lang="ts">
  import EmptyState from '../ui/EmptyState.svelte';
  import { unitLabel } from '../../lib/report/names.svelte';
  import { classColorVar } from '../../lib/report/format';
  import { classSlugOf } from '../../lib/report/combatant-gear';
  import { fightNotRatedLine, ratingColour } from '../../lib/report/rating-card';
  import { createReportRatingsFetch, type ReportRatingsFetch } from '../../lib/rating/report-ratings.svelte';
  import { sampleText } from '../../lib/report/standings';
  import { ratingCopy } from '../../lib/rating/copy';
  import { classForPlayer, guidForPlayer } from '../../lib/rating/roster-join';
  import Row from '../ui/Row.svelte';
  import Section from '../ui/Section.svelte';
  import Skeleton from '../ui/Skeleton.svelte';
  import Crest from '../ui/Crest.svelte';
  import Meter from '../ui/Meter.svelte';
  import type { SpecSample } from '../../lib/report/percentile';

  let {
    reportId,
    fightIndex,
    boss,
    roster,
    tabHref,
    samples = [],
    apiBase = undefined,
    fetcher: sharedFetch = undefined,
  }: {
    reportId: string;
    fightIndex: number;
    /** The pull's boss, for the line a fight nobody could be rated on reads. */
    boss: string;
    roster: { guid: string; name: string; class?: string }[];
    /** The Rating tab's url, kept with the fight. */
    tabHref: string;
    /** Each spec's logged kills on this boss (lib/report/percentile specSamples): what a fight nobody
     *  is rated on shows instead of a dead end (info-density r5 MUST 5). */
    samples?: readonly SpecSample[];
    apiBase?: string;
    /** The page's own ratings fetch, shared with the Rating tab; the panel makes one when given none. */
    fetcher?: ReportRatingsFetch;
  } = $props();

  // svelte-ignore state_referenced_locally
  const fetcher = sharedFetch ?? createReportRatingsFetch(apiBase);
  $effect(() => {
    fetcher.load(reportId, fightIndex);
  });

  const notRated = $derived(fightNotRatedLine(fetcher.data?.players ?? [], boss, fetcher.data?.min_sample));
  const minSample = $derived(fetcher.data?.min_sample ?? 0);
  const rows = $derived(
    (fetcher.data?.players ?? []).map((player) => ({ player, guid: guidForPlayer(player, roster) })),
  );
</script>

{#snippet killsList()}
  <!-- How far each spec on the pull is from a parse: logged kills of the spec on this boss. -->
  <ul class="grid gap-2" aria-label="Logged kills per spec" data-testid="rating-panel-samples">
    {#each samples as sample (`${sample.class}|${sample.spec}`)}
      <li class="grid grid-cols-[20px_minmax(0,1fr)_72px_auto] items-center gap-3 text-[14px]">
        <Crest cls={classSlugOf(sample.class) ?? ''} size={20} />
        <span class="truncate font-semibold" style:color={classColorVar(sample.class)}>{sample.spec}</span>
        <Meter value={Math.min(1, sample.ranked / minSample)} tone={sample.parsed ? 'kill' : 'accent'} />
        <span class="text-muted tabular-nums">{sampleText(sample, minSample)}</span>
      </li>
    {/each}
  </ul>
{/snippet}

{#if notRated !== null}
  <!-- Nobody on the fight is rated: no "Not rated" panel. Where the rankings counted the specs'
       kills the rail shows how far each is from a parse; otherwise nothing, and the Rating tab
       holds the pull's standings (info-density r6 MUST 1, AI-slop r6 MUST 2). -->
  {#if samples.length > 0 && minSample > 0}
    <Section
      title="Kills logged"
      meta="on this boss, by spec"
      action={{ label: ratingCopy.panelMore, href: tabHref }}
      testid="rating-panel"
      panel
    >
      {@render killsList()}
    </Section>
  {/if}
{:else}
  <Section
    title={ratingCopy.panelHeading}
    action={{ label: ratingCopy.panelMore, href: tabHref }}
    testid="rating-panel"
    panel
  >
    {#if fetcher.status === 'loading' || fetcher.status === 'idle'}
      <div data-testid="rating-panel-loading" aria-hidden="true"><Skeleton minHeight="min-h-[58px]" /></div>
    {:else if fetcher.status === 'flagged'}
      <EmptyState inset message={ratingCopy.flagged} testid="rating-panel-flagged" />
    {:else if fetcher.status === 'none'}
      <EmptyState inset message={ratingCopy.noRatingForTrash} testid="rating-panel-none" />
    {:else if fetcher.status === 'failed'}
      <EmptyState inset message={ratingCopy.fetchFailed} role="alert" testid="rating-panel-error" />
    {:else if rows.length === 0}
      <EmptyState inset message={ratingCopy.panelEmpty} testid="rating-panel-empty" />
    {:else}
      <div data-testid="rating-panel-rows">
        {#each rows as { player, guid } (player.player_key)}
          {@const colour = classColorVar(classForPlayer(guid, player.class, roster))}
          <Row title={unitLabel(player.player_name).text} open>
            {#snippet lead()}<Crest cls={classForPlayer(guid, player.class, roster)} size={28} />{/snippet}
            {#snippet titleContent()}<span style:color={colour}>{unitLabel(player.player_name).text}</span
              >{/snippet}
            {#snippet trail()}<span
                class={['text-[15px] font-bold tabular-nums', player.insufficient && 'text-muted']}
                style:color={player.insufficient ? undefined : ratingColour(player.overall)}
                data-testid="rating-panel-overall"
                title={player.insufficient
                  ? ratingCopy.insufficientNote(player.insufficient_reason)
                  : undefined}>{player.insufficient ? '–' : `${Math.round(player.overall)} of 100`}</span
              >{/snippet}
          </Row>
        {/each}
      </div>
    {/if}
  </Section>
{/if}
