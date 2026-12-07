<!-- web/src/components/guild/directory/GuildCard.svelte -->
<!-- One recruiting guild (design/mocks/leftnav, Recruiting guilds): crest, name, size and play
     style, the painted support badge in the corner from level I; where it plays, its language and
     loot; the raid week in the viewer's clock; the classes it wants; "Supported by N members".
     Level II wears the framed panel, level III the lead panel with its corners. No glows, no gold
     names: the badge and the frame carry the level. Reused by the home page's Featured places. -->
<script lang="ts">
  import { rulesetLabel } from '../../../lib/characters';
  import {
    badgeLevel,
    cardFrame,
    languageName,
    lootLabel,
    playStyleLabel,
    scheduleLine,
    supportedBy,
    type DirectoryGuild,
  } from '../../../lib/guild/directory';
  import { boostBadgeUrl } from '../../../lib/ui/assets';
  import { PLATE_SURFACE, classColor, frameClass } from '../../../lib/ui/primitives';
  import { classDisplayName } from '../../../lib/sim/spec-label';
  import Crest from '../../ui/Crest.svelte';
  import FactionCrest from '../../character/FactionCrest.svelte';
  import { guildMarkSrc } from '../../../lib/guild/mark';
  import Divided from '../../ui/Divided.svelte';
  import WeekStrip from '../../ui/WeekStrip.svelte';
  import FrameCorners from '../../ui/FrameCorners.svelte';
  import Tag from '../../ui/Tag.svelte';
  import { cardViewBeacon } from '../../../lib/guild/view-beacon';

  let {
    guild,
    level = guild.level,
    featured = false,
    fits = false,
  }: {
    guild: DirectoryGuild;
    /** The support level the card dresses for (the guild's own unless a preview says otherwise). */
    level?: number;
    /** On the Featured row: the card says so. */
    featured?: boolean;
    /** The viewer asked for days or hours and the guild's week answers them. */
    fits?: boolean;
  } = $props();

  const frame = $derived(cardFrame(level));
  const badge = $derived(badgeLevel(level));
  const raidDays = $derived(guild.schedule_local.map((s) => s.day));
  const when = $derived(scheduleLine(guild.schedule_local) || guild.schedule);
  const classes = $derived([...new Set(guild.wanted.map((w) => w.class))]);
  const faction = $derived(guild.faction === 'alliance' || guild.faction === 'horde' ? guild.faction : null);
  const style = $derived(playStyleLabel(guild.play_style));
  const loot = $derived(lootLabel(guild.loot));
  const sizeLine = $derived(
    `${guild.members} ${guild.members === 1 ? 'member' : 'members'}${style ? ` · ${style}` : ''}`,
  );
  const mark = $derived(guildMarkSrc({ crest_url: guild.crest_url, faction }));
  const facts = $derived(
    [
      `${guild.region.toUpperCase()} ${rulesetLabel(guild.ruleset)}`,
      languageName(guild.language),
      loot,
    ].filter((f): f is string => f !== null),
  );
</script>

<a
  class="{PLATE_SURFACE} {frameClass(frame)} guild-card flex flex-col"
  href={guild.path}
  data-testid="guild-card"
  data-level={level}
  use:cardViewBeacon={guild.guild_id}
>
  {#if frame === 'lead'}<FrameCorners />{/if}
  {#if featured}
    <div class="text-gold px-4 pt-3 text-[12px] font-bold" data-testid="guild-card-featured">Featured</div>
  {/if}
  <div class="flex items-center gap-3 px-4 pt-4 pb-2">
    <FactionCrest {faction} src={mark} small />
    <div class="min-w-0">
      <div class="font-title text-cream truncate text-[18px] leading-[22px]">{guild.name}</div>
      <div class="text-muted mt-0.5 text-[13px] leading-[18px]">{sizeLine}</div>
    </div>
    {#if badge !== null}
      <img
        class="ml-auto size-14 flex-none self-start"
        src={boostBadgeUrl(badge, 64)}
        srcset={`${boostBadgeUrl(badge, 64)} 1x, ${boostBadgeUrl(badge, 128)} 2x`}
        alt={`Level ${badge} guild`}
        width="56"
        height="56"
        loading="lazy"
        data-testid="guild-card-badge"
      />
    {/if}
  </div>
  <div class="text-text flex flex-wrap gap-x-3.5 gap-y-1 px-4 text-[13.5px]">
    {#if faction !== null}
      <span>{faction === 'alliance' ? 'Alliance' : 'Horde'}</span>
    {/if}
    {#each facts as fact (fact)}<span>{fact}</span>{/each}
  </div>
  <div class="flex items-end justify-between gap-2.5 px-4 py-3">
    <WeekStrip days={raidDays} label={when === '' ? 'No raid days set' : `Raids ${when}`} />
    {#if fits}<Tag tone="gold">Fits your nights</Tag>{/if}
  </div>
  {#if when !== ''}
    <div class="text-text px-4 pb-2 text-[13px]" data-testid="guild-card-when">{when}</div>
  {/if}
  {#if classes.length > 0}
    <div class="flex flex-wrap gap-2.5 px-4 pb-3.5">
      {#each classes as cls (cls)}
        <span
          class="inline-flex items-center gap-1.5 text-[13px] font-bold"
          style={`color: ${classColor(cls)}`}><Crest {cls} size={24} />{classDisplayName(cls)}</span
        >
      {/each}
    </div>
  {/if}
  <div class="text-muted mt-auto px-4 pb-2.5 text-[13px]">
    <Divided gap={0}>
      <div class="flex justify-between gap-2.5">
        <span
          >{guild.wanted.length === 0
            ? 'Open to every class'
            : `Wants ${classes.length} ${classes.length === 1 ? 'class' : 'classes'}`}</span
        >
        {#if badge !== null}<span data-testid="guild-card-supported">{supportedBy(guild.supporters)}</span
          >{/if}
      </div>
    </Divided>
  </div>
</a>

<style>
  .guild-card {
    color: inherit;
    text-decoration: none;
  }
  .guild-card:hover .font-title {
    text-decoration: underline;
  }
</style>
