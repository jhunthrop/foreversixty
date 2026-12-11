<!-- web/src/components/sim/SimThisRunSection.svelte -->
<!-- This run (sim spec 2026-11-06 §4.5, §4.9; spec 2026-11-04-sim-results 3.12), its own chunk:
     the fight, the target and the engine as Facts, then On you, On the target and Consumables as
     IconLists (each count is the entries listed; the buffs with no effect on this spec dimmed and
     last), then the two small actions: Copy JSON and Download JSON. It loads what only it reads:
     the buff table and the spec's weights. DetailsCard stays for bulk and weights results
     (SavedKind). -->
<script lang="ts">
  import { iconUrl } from '../../lib/ui/assets';
  import activeBuild from '../../data/active-build.json';
  import { loadWeights } from '../../lib/game/load';
  import { damageSchools, type SpecWeights } from '../../lib/sim/buff-effect';
  import { loadBuffNames } from '../../lib/sim/buff-names';
  import { settingsCopy as copy } from '../../lib/sim/settings-copy';
  import {
    settingsChipGroups,
    settingsRows,
    type SettingsBuffs,
    type SettingsChip,
  } from '../../lib/sim/settings-rows';
  import type { SimResult } from '../../lib/sim/types';
  import type { Fact, IconListItem } from '../../lib/ui/facts';
  import Button from '../ui/Button.svelte';
  import CopyButton from '../ui/CopyButton.svelte';
  import Facts from '../ui/Facts.svelte';
  import IconList from '../ui/IconList.svelte';
  import Section from '../ui/Section.svelte';

  let { result, simId = '' }: { result: SimResult; simId?: string } = $props();

  const ENGINE_SHA_LENGTH = 7;
  const build = activeBuild.build;

  let buffs = $state<SettingsBuffs>({});
  let weights = $state<SpecWeights>({});

  // One load each, for the one result this section shows. A failed file leaves it standing: the
  // lists fall back to legible names.
  void (async () => {
    try {
      buffs = (await loadBuffNames(build)).entries;
    } catch (error) {
      console.error('sim this run: the buff table did not load', error);
    }
  })();
  void (async () => {
    try {
      const rows = await loadWeights(build);
      weights = rows.find((row) => row.spec === result.request.spec)?.weights ?? {};
    } catch (error) {
      console.error('sim this run: the stat weights did not load', error);
    }
  })();

  const facts = $derived<Fact[]>([
    ...settingsRows(result).map((row) => ({ ...row, testid: `sim-settings-${row.id}` })),
    {
      id: 'engine',
      label: copy.keys.engine,
      value: result.engine_version.slice(0, ENGINE_SHA_LENGTH),
      muted: true,
      testid: 'sim-settings-engine',
    },
  ]);
  const groups = $derived(
    settingsChipGroups(result, buffs, weights, damageSchools(result.summary.damage_done), (stem) =>
      iconUrl(build, stem),
    ),
  );

  const entry = (chip: SettingsChip, dim: boolean): IconListItem => ({
    id: chip.id,
    name: chip.reason === null ? chip.name : `${chip.name} · ${chip.reason}`,
    icon: chip.icon,
    dim,
  });

  const fileName = $derived(copy.fileName(simId !== '' ? simId : (result.sim_id ?? 'result')));
  const resultJson = (): string => JSON.stringify(result, null, 2);

  function downloadJson(): void {
    const url = URL.createObjectURL(new Blob([resultJson()], { type: 'application/json' }));
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = fileName;
    anchor.click();
    URL.revokeObjectURL(url);
  }
</script>

<Section panel title={copy.title} testid="sim-settings-card">
  <Facts items={facts} />
  {#each groups as group (group.id)}
    <IconList
      label={copy.group(group.label, group.count)}
      items={[
        ...group.chips.map((chip) => entry(chip, false)),
        ...group.noEffect.map((chip) => entry(chip, true)),
      ]}
      testid={`sim-settings-group-${group.id}`}
    />
  {/each}
  <div class="flex flex-wrap gap-2 pt-5">
    <CopyButton text={resultJson} label={copy.copyJson} testid="sim-copy-json" />
    <Button size="sm" onclick={downloadJson} testid="sim-download-json">{copy.downloadJson}</Button>
  </div>
</Section>
