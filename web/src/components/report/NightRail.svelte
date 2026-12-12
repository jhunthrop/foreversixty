<!-- web/src/components/report/NightRail.svelte -->
<!-- The night rail under The night (info-density r6 MUST 2): Prep (who pulled a boss with no flask,
     who wears unenchanted pieces), Deaths (the players who died most) and First death on wipes
     (what killed the first player, wipe by wipe). Every name opens its player and every pull its
     pull. From 1024 they are three panels down the rail; below it, where the rail leads the page,
     they fold to one row of three counts, each opening its list in place. -->
<script lang="ts">
  import { counted } from '../../lib/format/number';
  import type { SpellIconOf } from '../../lib/guild/report-spell-icons';
  import { classColorVar } from '../../lib/report/format';
  import type { Night } from '../../lib/report/night';
  import { NIGHT_RAIL_ROWS, nightRail, type NightPrepPlayer } from '../../lib/report/night-rail';
  import type { FightEntry, Summary } from '../../lib/report/types';
  import Crest from '../ui/Crest.svelte';
  import Plate from '../ui/Plate.svelte';
  import Row from '../ui/Row.svelte';
  import Section from '../ui/Section.svelte';
  import SpellIcon from '../ui/SpellIcon.svelte';

  let {
    night,
    fights,
    summaries,
    classOf,
    playerHref,
    pullHref,
    spellIcon,
  }: {
    /** The folded night: rebuilt as each pull's summary lands, which refolds the rail. */
    night: Night;
    /** The night's pulls, and the page's cache of their summaries (a plain Map, read on each refold). */
    fights: readonly FightEntry[];
    summaries: ReadonlyMap<number, Summary>;
    classOf: ReadonlyMap<string, string>;
    playerHref: (guid: string) => string;
    pullHref: (index: number) => string;
    spellIcon: SpellIconOf;
  } = $props();

  const rail = $derived(
    nightRail(
      fights.filter((entry) => !entry.in_progress),
      summaries,
      night.players,
      night.histories,
    ),
  );

  type Fold = 'prep' | 'deaths' | 'killers';
  /** The list open on a phone; none until one is pressed. */
  let open = $state<Fold | null>(null);

  const LINK = 'text-gold font-semibold hover:underline';
  const prepCount = $derived(
    new Set([...rail.prep.noFlask, ...rail.prep.unenchanted].map((player) => player.guid)).size,
  );
  const totalDeaths = $derived(rail.deaths.reduce((sum, row) => sum + row.deaths, 0));
  const wipes = $derived(rail.killers.reduce((sum, killer) => sum + killer.pulls.length, 0));
  const folds = $derived(
    [
      {
        id: 'prep' as const,
        label: 'Prep',
        value: counted(prepCount, 'player'),
        show: rail.prep.checked > 0,
      },
      { id: 'deaths' as const, label: 'Deaths', value: String(totalDeaths), show: rail.deaths.length > 0 },
      {
        id: 'killers' as const,
        label: 'First deaths',
        value: counted(wipes, 'wipe'),
        show: rail.killers.length > 0,
      },
    ].filter((fold) => fold.show),
  );

  const more = (total: number): number => Math.max(0, total - NIGHT_RAIL_ROWS);
</script>

{#snippet playerName(guid: string, name: string, cls: string | undefined)}
  <a class="hover:underline" style:color={classColorVar(cls)} href={playerHref(guid)}>{name}</a>
{/snippet}

{#snippet moreLine(count: number, noun: string)}
  {#if count > 0}<p class="text-muted pt-2 text-[13px]">and {counted(count, noun)} more</p>{/if}
{/snippet}

{#snippet prepGroup(label: string, players: readonly NightPrepPlayer[], testid: string)}
  {#if players.length > 0}
    <div data-testid={testid}>
      <p class="text-muted pt-2 text-[13px] font-semibold">
        {label} · {counted(players.length, 'player')}
      </p>
      {#each players.slice(0, NIGHT_RAIL_ROWS) as player (player.guid)}
        {@const cls = classOf.get(player.guid)}
        <Row
          title={player.name}
          sub={label === 'No flask' ? undefined : player.unenchanted.join(', ').toLowerCase()}
          density="slim"
          open
        >
          {#snippet lead()}<Crest {cls} size={24} />{/snippet}
          {#snippet titleContent()}{@render playerName(player.guid, player.name, cls)}{/snippet}
          {#snippet trail()}
            {#if label === 'No flask' && player.firstNoFlask !== undefined}
              <a class="{LINK} text-[13px] tabular-nums" href={pullHref(player.firstNoFlask)}
                >{player.noFlask} of {counted(player.checked, 'pull')}</a
              >
            {:else}
              <span class="text-muted text-[13px] tabular-nums"
                >{counted(player.unenchanted.length, 'slot')}</span
              >
            {/if}
          {/snippet}
        </Row>
      {/each}
      {@render moreLine(more(players.length), 'player')}
    </div>
  {/if}
{/snippet}

{#snippet prepBody()}
  {#if rail.prep.noFlask.length + rail.prep.unenchanted.length === 0}
    <p class="text-muted text-[14px]" data-testid="night-prep-clean">
      All {counted(rail.prep.checked, 'player')} flasked and enchanted.
    </p>
  {:else}
    {@render prepGroup('No flask', rail.prep.noFlask, 'night-prep-flask')}
    {@render prepGroup('Unenchanted', rail.prep.unenchanted, 'night-prep-enchants')}
  {/if}
{/snippet}

{#snippet deathsBody()}
  {#each rail.deaths.slice(0, NIGHT_RAIL_ROWS) as row (row.guid)}
    <Row title={row.name} sub={`Died on ${row.diedIn} of ${counted(row.pulls, 'pull')}`} density="slim" open>
      {#snippet lead()}<Crest cls={row.class ?? classOf.get(row.guid)} size={24} />{/snippet}
      {#snippet titleContent()}{@render playerName(
          row.guid,
          row.name,
          row.class ?? classOf.get(row.guid),
        )}{/snippet}
      {#snippet trail()}<b class="text-strong text-[15px] tabular-nums">{row.deaths}</b>{/snippet}
    </Row>
  {/each}
  {@render moreLine(more(rail.deaths.length), 'player')}
{/snippet}

{#snippet killersBody()}
  {#each rail.killers.slice(0, NIGHT_RAIL_ROWS) as killer (killer.killer)}
    <Row title={killer.killer} density="slim" open align="start">
      {#snippet lead()}<SpellIcon
          socket
          tip={killer.spellId || undefined}
          size={24}
          url={spellIcon(killer.spellId, killer.spell)}
        />{/snippet}
      {#snippet subContent()}
        <span class="flex flex-wrap gap-x-2">
          {#each killer.pulls as pull (pull.index)}
            <a class="{LINK} font-normal" href={pullHref(pull.index)} title="Open this pull"
              >{pull.boss} {pull.pull}</a
            >
          {/each}
        </span>
      {/snippet}
      {#snippet trail()}<b class="text-strong text-[15px] tabular-nums">{killer.pulls.length}</b>{/snippet}
    </Row>
  {/each}
  {@render moreLine(more(rail.killers.length), 'killer')}
{/snippet}

{#if folds.length > 0}
  <div class="flex flex-col gap-[var(--section-gap)] max-lg:hidden" data-testid="night-rail">
    {#if rail.prep.checked > 0}
      <Section
        title="Prep"
        meta={`${counted(rail.prep.checked, 'player')} checked`}
        panel
        testid="night-prep"
      >
        {@render prepBody()}
      </Section>
    {/if}
    {#if rail.deaths.length > 0}
      <Section title="Deaths" meta={`${totalDeaths} over the night`} panel testid="night-deaths">
        {@render deathsBody()}
      </Section>
    {/if}
    {#if rail.killers.length > 0}
      <Section title="First death on wipes" meta={counted(wipes, 'wipe')} panel testid="night-killers">
        {@render killersBody()}
      </Section>
    {/if}
  </div>

  <div class="lg:hidden" data-testid="night-rail-fold">
    <Plate>
      <div class="px-[14px] py-1">
        <div class="flex" role="group" aria-label="The night in detail">
          {#each folds as fold (fold.id)}
            <button
              type="button"
              class="night-fold focus-visible:outline-gold flex min-h-11 flex-1 flex-col items-start justify-center py-2 text-left focus-visible:outline-2"
              aria-expanded={open === fold.id}
              data-testid={`night-fold-${fold.id}`}
              onclick={() => (open = open === fold.id ? null : fold.id)}
            >
              <span class="text-muted text-[12px] font-semibold">{fold.label}</span>
              <span
                class={['text-[14px] font-bold tabular-nums', open === fold.id ? 'text-gold' : 'text-strong']}
                >{fold.value}</span
              >
            </button>
          {/each}
        </div>
        {#if open !== null}
          <div class="border-line-soft border-t pb-2" data-testid="night-fold-body">
            {#if open === 'prep'}{@render prepBody()}
            {:else if open === 'deaths'}{@render deathsBody()}
            {:else}{@render killersBody()}{/if}
          </div>
        {/if}
      </div>
    </Plate>
  </div>
{/if}
