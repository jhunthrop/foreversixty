<!-- web/src/components/sim/SimHolding.svelte -->
<!-- /sim while it restores the stored character (lib/sim/hold.ts): the character's page itself at
     its ready geometry, waiting for its content, so the character fills it in place and nothing
     moves. The head is the character's (its name, its class crest and title colour from the
     pre-paint pointer hints, the tool tabs). Its meta lines keep their room (a typical line, never
     shown, so the room wraps as theirs will). The answer is the one the spec gets before a run: for
     a spec the simulator does not run, the real "Not simulated yet" and its Spec support link (the
     head script picks it, html[data-sim-hold="unsimulated"]); else the ready answer's empty room. The run line is the real one at its defaults and inert.
     The body is SimPreRun's: the Gear panel holding the shared paperdoll frame with its sockets
     empty (GearDoll while its items load, titled with the spec), and the Rotation panel in the
     rail. Only the page shell (sim.astro) renders it, its titles empty for the head script to fill
     (lib/sim/hold.ts); the island draws that same filled markup until the character and the
     before-a-run chunk are both in, so the visitor sees this, then the page. -->
<script lang="ts">
  import activeBuild from '../../data/active-build.json';
  import GearDoll from '../character/GearDoll.svelte';
  import Page from '../ui/Page.svelte';
  import PageHeader from '../ui/PageHeader.svelte';
  import Section from '../ui/Section.svelte';
  import SimAnswer from './SimAnswer.svelte';
  import SimRunBar from './SimRunBar.svelte';
  import SimToolTabs from './SimToolTabs.svelte';
  import { gearCopy } from '../../lib/gear/copy';
  import { MAX_LEVEL } from '../../lib/sim/character';
  import { GEAR_DOLL_WIDTH, GEAR_PAIR_GRID } from '../../lib/sim/gear-layout';
  import { HOLD_DOLL_TESTID, HOLD_META_SAMPLE, HOLD_SPEC_TOKEN } from '../../lib/sim/hold';
  import { simPageCopy as copy } from '../../lib/sim/page-copy';
  import { gearCardCopy, rotationCardCopy } from '../../lib/sim/input-cards-copy';
  import { defaultSettings } from '../../lib/sim/settings';

  const settings = defaultSettings();
  const ignore = (): void => {};
</script>

<div class="sim-hold" data-testid="sim-hold" aria-busy="true">
  <PageHeader title="" testid="sim-hold-head" titleTestid="sim-hold-title">
    {#snippet crest()}<span class="crest sim-hold-crest" aria-hidden="true"></span>{/snippet}
    {#snippet meta()}
      <!-- The room of the ready head's two meta lines (race, spec, level, talents, item level;
           where the gear came from), held by a typical pair never shown. -->
      {#each HOLD_META_SAMPLE as line, index (index)}<span class="invisible" aria-hidden="true" data-hold-fill
          >{line}</span
        >{/each}
    {/snippet}
    {#snippet answer()}
      <span class="sim-hold-ready"
        ><SimAnswer model={{ state: 'none', label: '', primary: 'run' }}
          >{#snippet badge()}{/snippet}</SimAnswer
        ></span
      >
      <span class="sim-hold-unsim"
        ><SimAnswer
          model={{
            state: 'not-simulated',
            label: copy.answer.notSimulated,
            caption: { rest: copy.answer.notSimulatedCaption(HOLD_SPEC_TOKEN) },
            primary: 'disabled',
          }}
        /></span
      >
    {/snippet}
    {#snippet actions()}
      <span class="sim-hold-unsim"
        ><a class="text-gold text-[14px] font-semibold" href={copy.answer.specSupportHref}
          >{copy.answer.specSupport}</a
        ></span
      >
    {/snippet}
    {#snippet tabs()}<SimToolTabs testid="sim-hold-nav" />{/snippet}
  </PageHeader>
  <div inert>
    <SimRunBar
      {settings}
      precisionId="normal"
      spec=""
      level={MAX_LEVEL}
      primary="disabled"
      busy={false}
      onsettings={ignore}
      onprecision={ignore}
      onprimary={ignore}
      onmore={ignore}
    />
  </div>
  <Page layout="split" panels testid="sim-hold-body">
    <Section panel title={gearCardCopy.title} testid="sim-hold-gear">
      <div class="@container">
        <div class={GEAR_PAIR_GRID}>
          <div class={GEAR_DOLL_WIDTH}>
            <GearDoll
              slots={[]}
              mode="worn"
              build={activeBuild.build}
              loading
              title=""
              form="auto"
              head={false}
              label={gearCopy.listLabel}
              testid={HOLD_DOLL_TESTID}
            />
          </div>
        </div>
      </div>
    </Section>
    {#snippet rail()}
      <Section panel title={rotationCardCopy.title} testid="sim-hold-rotation"><span></span></Section>
    {/snippet}
  </Page>
</div>

<style>
  /* The answer the spec gets before a run: one of the two, by the head script's mark. */
  .sim-hold-ready {
    display: contents;
  }
  .sim-hold-unsim {
    display: none;
  }
  :global(html[data-sim-hold='unsimulated']) .sim-hold-unsim {
    display: contents;
  }
  :global(html[data-sim-hold='unsimulated']) .sim-hold-ready {
    display: none;
  }
  /* The name lands before the island (sim.astro's head script); the title takes the pointer's
     class colour from the same pre-paint hint the header's crest uses (styles/crest.css). */
  .sim-hold :global(.ui-title) {
    color: var(--pointer-color, var(--color-cream)) !important;
  }
  .sim-hold-crest {
    width: 56px;
    height: 56px;
    --c: var(--pointer-color);
    background-image: var(--pointer-crest, none);
    background-size: cover;
  }
</style>
