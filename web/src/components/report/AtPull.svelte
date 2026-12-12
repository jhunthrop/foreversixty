<!-- web/src/components/report/AtPull.svelte -->
<!-- The Summary rail's At pull (raid log spec 2026-12-09 section 7; info-density r5 MUSTs 1 and 2):
     the pull's gear and preparation check. Only the players with something to fix are listed, each
     one line (no flask or food the engine proved missing, unenchanted slots, pieces far under their
     own item level) with Gear ›, under a one-line count of them and of the clean players (AI-slop r6
     MUST 2). Every player, with ilvl and the Gear and Sim links, stays folded under it. -->
<script lang="ts">
  import { unitLabel } from '../../lib/report/names.svelte';
  import { itemLevelSpan } from '../../lib/report/format';
  import { auditLine, auditPull, flagged } from '../../lib/report/gear-audit';
  import { counted } from '../../lib/format/number';
  import type { CombatantRow } from '../../lib/report/types';
  import Crest from '../ui/Crest.svelte';
  import Disclosure from '../ui/Disclosure.svelte';
  import Row from '../ui/Row.svelte';
  import Section from '../ui/Section.svelte';

  let {
    combatants,
    classOf,
    gearHref,
    simHref,
  }: {
    combatants: readonly CombatantRow[];
    classOf: ReadonlyMap<string, string>;
    gearHref: (guid: string) => string;
    simHref: (guid: string) => string;
  } = $props();

  const LINK_CLASS =
    'text-gold text-[14px] font-semibold [@media(pointer:coarse)]:-my-3 [@media(pointer:coarse)]:inline-block [@media(pointer:coarse)]:py-3';

  const byGuid = $derived(new Map(combatants.map((row) => [row.guid, row])));
  const audits = $derived(auditPull(combatants));
  const toFix = $derived(audits.filter(flagged));
  const clean = $derived(audits.length - toFix.length);
</script>

<Section title="At pull" meta={itemLevelSpan(combatants)} panel testid="at-pull-card">
  {#if toFix.length === 0}
    <p class="text-muted text-[14px]" data-testid="at-pull-clean">
      Every sheet enchanted, nothing far under its wearer's item level.
    </p>
  {:else}
    <p class="text-muted pb-1 text-[14px]" data-testid="at-pull-count">
      {toFix.length} of {counted(combatants.length, 'player')} with something to fix{clean > 0
        ? `, ${clean} clean`
        : ''}
    </p>
    <div data-testid="at-pull-audit">
      {#each toFix as audit (audit.guid)}
        {@const combatant = byGuid.get(audit.guid)}
        {#if combatant !== undefined}
          {@const label = unitLabel(combatant.name).text}
          <Row title={label} sub={auditLine(audit)} open>
            {#snippet lead()}<Crest cls={classOf.get(audit.guid)} size={28} />{/snippet}
            {#snippet trail()}<a class={LINK_CLASS} href={gearHref(audit.guid)}>Gear ›</a>{/snippet}
          </Row>
        {/if}
      {/each}
    </div>
  {/if}
  <Disclosure summary={`All ${counted(combatants.length, 'player')}`} summaryTestid="at-pull-toggle">
    {#each combatants as combatant (combatant.guid)}
      {@const label = unitLabel(combatant.name).text}
      <Row
        title={label}
        sub={[
          combatant.spec ?? classOf.get(combatant.guid) ?? '',
          combatant.item_level ? `ilvl ${combatant.item_level}` : '',
        ]
          .filter((part) => part !== '')
          .join(' · ')}
        open
      >
        {#snippet lead()}<Crest cls={classOf.get(combatant.guid)} size={28} />{/snippet}
        {#snippet trail()}<span class="flex gap-3" data-testid="at-pull-links"
            ><a class={LINK_CLASS} href={gearHref(combatant.guid)}>Gear ›</a><a
              class={LINK_CLASS}
              href={simHref(combatant.guid)}
              data-testid="combatant-sim-link">Sim ›</a
            ></span
          >{/snippet}
      </Row>
    {/each}
  </Disclosure>
</Section>
