<!-- web/src/components/guild/directory/GuildCard.svelte -->
<!-- One recruiting guild (design/mocks/leftnav, Recruiting guilds; persona gate 2026-12-06): the
     header image from level I, crest, name (it wraps, never truncates), size and play style, the
     painted support badge from level I; on the Featured row a "Featured" tag beside the raid week;
     where it plays, its language, loot and tier progress; the guild's own pitch in two lines; the
     raid week in the viewer's clock; one chip per wanted line ("Holy Priest", the note on hover);
     the reply speed and "Supported by N members". Level II wears the framed panel, level III the
     lead panel, its content inset clear of the corner flourishes. No glows, no gold names: the
     badge and the frame carry the level. Reused by the home page's Featured guilds. -->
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
    wantedChips,
    type DirectoryGuild,
  } from '../../../lib/guild/directory';
  import { progressLine } from '../../../lib/guild/progress-line';
  import { replySpeedLine } from '../../../lib/guild/reply-speed';
  import { boostBadgeUrl } from '../../../lib/ui/assets';
  import { PLATE_SURFACE, classColor, frameClass } from '../../../lib/ui/primitives';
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
  const wanted = $derived(wantedChips(guild.wanted));
  const faction = $derived(guild.faction === 'alliance' || guild.faction === 'horde' ? guild.faction : null);
  const style = $derived(playStyleLabel(guild.play_style));
  const members = $derived(`${guild.members} ${guild.members === 1 ? 'member' : 'members'}`);
  const mark = $derived(guildMarkSrc({ crest_url: guild.crest_url, faction }));
  const facts = $derived(
    [
      faction === null ? null : faction === 'alliance' ? 'Alliance' : 'Horde',
      `${guild.region.toUpperCase()} ${rulesetLabel(guild.ruleset)}`,
      languageName(guild.language),
      lootLabel(guild.loot),
      progressLine(guild.bosses_raid, guild.bosses_down, guild.bosses_total) || null,
    ].filter((f): f is string => f !== null),
  );
  const reply = $derived(replySpeedLine(guild.reply_hours));
  const supported = $derived(badge === null ? '' : supportedBy(guild.supporters));
  const header = $derived(badge === null ? null : guild.header_url);
  /** The lead panel's corners take the card's edges: its rows sit further in. */
  const inset = $derived(frame === 'lead' ? 'px-6' : 'px-4');
</script>

<a
  class="{PLATE_SURFACE} {frameClass(frame)} guild-card flex flex-col"
  class:pb-2={frame === 'lead'}
  href={guild.path}
  data-testid="guild-card"
  data-level={level}
  use:cardViewBeacon={guild.guild_id}
>
  {#if frame === 'lead'}<FrameCorners />{/if}
  {#if header !== null}
    <img
      class="guild-card-header h-[72px] w-full object-cover"
      src={header}
      alt=""
      loading="lazy"
      data-testid="guild-card-header"
    />
  {/if}
  <div
    class="flex items-center gap-3 {inset} pb-2"
    class:pt-4={frame !== 'lead'}
    class:pt-6={frame === 'lead'}
  >
    <FactionCrest {faction} src={mark} small />
    <div class="min-w-0 flex-1">
      <div class="font-title text-cream text-[18px] leading-[22px] [overflow-wrap:anywhere]">
        {guild.name}
      </div>
      <!-- Each fact keeps its leading dot; the line's own start clips it, so a wrapped line never
           opens on a separator. -->
      <div class="guild-card-meta text-muted mt-0.5 text-[13px] leading-[18px]">
        <span class="guild-card-meta-items">
          <span>{members}</span>
          {#if style}<span>{style}</span>{/if}
        </span>
      </div>
    </div>
    {#if badge !== null}
      <img
        class="size-14 flex-none self-start"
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
  <div class="text-text flex flex-wrap gap-x-3.5 gap-y-1 {inset} text-[13.5px]">
    {#each facts as fact (fact)}<span>{fact}</span>{/each}
  </div>
  {#if guild.pitch.trim() !== ''}
    <p class="text-text m-0 {inset} line-clamp-2 pt-2 text-[13.5px] leading-5" data-testid="guild-card-pitch">
      {guild.pitch}
    </p>
  {/if}
  <div class="flex items-end justify-between gap-2.5 {inset} py-3">
    <WeekStrip days={raidDays} label={when === '' ? 'No raid days set' : `Raids ${when}`} />
    {#if featured || fits}
      <span class="flex flex-wrap justify-end gap-1.5">
        {#if featured}<span data-testid="guild-card-featured"><Tag tone="gold">Featured</Tag></span>{/if}
        {#if fits}<Tag tone="gold">Fits your nights</Tag>{/if}
      </span>
    {/if}
  </div>
  {#if when !== ''}
    <div class="text-text {inset} pb-2 text-[13px]" data-testid="guild-card-when">{when}</div>
  {/if}
  <div class="flex flex-wrap gap-x-2.5 gap-y-1.5 {inset} pb-3.5" data-testid="guild-card-wanted">
    {#each wanted as want (want.key)}
      <span
        class="inline-flex items-center gap-1.5 text-[13px] font-bold"
        style={`color: ${classColor(want.cls)}`}
        title={want.note === '' ? undefined : want.note}><Crest cls={want.cls} size={24} />{want.label}</span
      >
    {:else}
      <span class="text-muted text-[13px]">Open to every class</span>
    {/each}
  </div>
  {#if reply !== '' || supported !== ''}
    <div class="text-muted mt-auto {inset} pb-2.5 text-[13px]">
      <Divided gap={0}>
        <div class="flex flex-wrap justify-between gap-x-2.5 pt-2">
          <span data-testid="guild-card-reply">{reply}</span>
          {#if supported !== ''}<span data-testid="guild-card-supported">{supported}</span>{/if}
        </div>
      </Divided>
    </div>
  {/if}
</a>

<style>
  .guild-card {
    color: inherit;
    text-decoration: none;
  }
  .guild-card:hover .font-title {
    text-decoration: underline;
  }
  .guild-card-meta {
    overflow: hidden;
  }
  .guild-card-meta-items {
    display: flex;
    flex-wrap: wrap;
    margin-left: -14px;
  }
  .guild-card-meta-items > span {
    position: relative;
    padding-left: 14px;
    white-space: nowrap;
  }
  .guild-card-meta-items > span::before {
    content: '·';
    position: absolute;
    left: 4px;
  }
  .guild-card-header {
    border-radius: calc(var(--radius-plate) - 1px) calc(var(--radius-plate) - 1px) 0 0;
  }
</style>
