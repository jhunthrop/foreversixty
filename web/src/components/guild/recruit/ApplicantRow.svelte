<!-- web/src/components/guild/recruit/ApplicantRow.svelte -->
<!-- One open application (guild dense spec, h-guild-tabs): crest, the name in class colour and the
     spec; from 1280 the figures in fixed columns under the list's head line (item level, the best
     boss kill as "91 · 465 HPS", days waiting), then the officers' Votes with the viewer's own,
     Accept and Decline (one row on a phone). Under the row, full width: the availability and the
     applicant's message, then the sheet's facts with the best kill's boss linked to the fight, then
     the thread toggle with its count and "Applicant replied" when an officer owes the answer. -->
<script lang="ts">
  import type { CompGapRow } from '../../../lib/guild/dense/week-board';
  import type { ApplicationVote, OfficerApplication } from '../../../lib/guild/recruit-api';
  import { applicationsCopy as copy } from '../../../lib/guild/recruit-copy';
  import { applicantFacts, killFigure } from '../../../lib/guild/applications-view';
  import { seatFill, waitedWords } from '../../../lib/guild/applicant-figures';
  import { classTone, LINK } from '../../../lib/ui/primitives';
  import Crest from '../../ui/Crest.svelte';
  import Button from '../../ui/Button.svelte';
  import Disclosure from '../../ui/Disclosure.svelte';
  import Row from '../../ui/Row.svelte';
  import Tag from '../../ui/Tag.svelte';
  import Votes from '../../ui/Votes.svelte';
  import ApplicationThread from '../applications/ApplicationThread.svelte';
  import { APPLICANT_ACTIONS, APPLICANT_COLUMNS } from './applicant-columns';
  import { applicantReplied, killHref, sheetFacts, threadToggleLabel } from './applicant-sheet';
  import { SEP } from '../../../lib/guild/raid-copy';
  import { signed } from '../../../lib/guild/planner-facts';
  import { parseFigure } from '../../../lib/report/format';

  let {
    application,
    guildId,
    busy,
    error,
    gaps = null,
    median = null,
    now = new Date(),
    focused = false,
    onVote,
    onDecide,
  }: {
    application: OfficerApplication;
    /** The guild, for the message thread's reads. */
    guildId: number;
    busy: boolean;
    error: string;
    /** The next raid's seats against its comp; null leaves the Fills column dashed. */
    gaps?: readonly CompGapRow[] | null;
    /** The guild's median item level; null leaves the delta off. */
    median?: number | null;
    now?: Date;
    /** Opened from a link (`?app={id}`): the thread starts open and the row scrolls into view. */
    focused?: boolean;
    onVote: (vote: ApplicationVote | null) => void;
    onDecide: (decision: 'accept' | 'decline') => void;
  } = $props();

  const character = $derived(application.character);
  const parse = $derived(character.best_parse);
  const fill = $derived(seatFill(character, gaps));
  const facts = $derived(sheetFacts(application.sheet));
  let threadOpen = $state(false);
  let block: HTMLDivElement | undefined = $state();
  $effect(() => {
    if (!focused) return;
    threadOpen = true;
    block?.scrollIntoView({ block: 'start' });
  });
</script>

<div
  class="last:border-b-0 [&>.ui-row]:border-b-0"
  data-testid={`guild-application-block-${application.id}`}
  data-focused={focused ? '' : undefined}
  bind:this={block}
>
  <Row
    title={character.name}
    titleTone={classTone(character.class ?? '')}
    wrapTrail="xl"
    density="slim"
    testid={`guild-application-${application.id}`}
  >
    {#snippet lead()}<Crest cls={character.class ?? ''} size={28} />{/snippet}
    {#snippet subContent()}
      <span class="xl:hidden">{applicantFacts(character)}</span><span class="hidden xl:inline"
        >{character.spec_name ?? ''}</span
      >{#if fill !== null}&#32;<span
          class="block whitespace-nowrap xl:ml-1 xl:inline {fill.short ? 'text-gold' : 'text-muted'}"
          data-testid="guild-application-fills">{fill.text}</span
        >{/if}{#if error !== ''}<span class="text-wipe block" role="alert">{error}</span>{/if}
    {/snippet}
    {#snippet trail()}
      <span class="hidden {APPLICANT_COLUMNS} text-[14px] xl:grid" data-testid="guild-application-figures">
        <span class="text-strong"
          >{character.item_level ?? '–'}{#if median !== null && character.item_level !== null}<span
              class="text-muted ml-1 font-normal">{signed(character.item_level - median)}</span
            >{/if}</span
        >
        {#if parse === null}<span class="text-muted">–</span>
        {:else}
          <span
            >{#if parse.percentile !== null}{@const figure = parseFigure(parse.percentile)}<b
                style:color={figure.color}
                aria-label={figure.label}>{figure.text}</b
              ><span class="text-muted">{SEP}</span>{/if}<span class="text-muted">{killFigure(parse)}</span
            ></span
          >
        {/if}
        <span>{waitedWords(application.created_at, now)}</span>
      </span>
      <span class="flex flex-wrap items-center justify-end gap-2 {APPLICANT_ACTIONS}">
        <Votes
          yes={application.votes.yes}
          no={application.votes.no}
          voters={application.votes.voters}
          mine={application.votes.mine}
          subject={character.name}
          {onVote}
          disabled={busy}
          testid="guild-application-votes"
        />
        <span class="flex flex-nowrap items-center gap-2">
          <Button
            size="sm"
            tone="secondary"
            disabled={busy}
            onclick={() => onDecide('accept')}
            testid="guild-application-accept">{copy.accept}</Button
          >
          <Button
            size="sm"
            tone="ghost"
            disabled={busy}
            onclick={() => onDecide('decline')}
            testid="guild-application-decline">{copy.decline}</Button
          >
        </span>
      </span>
    {/snippet}
  </Row>
  <div class="flex flex-col gap-1 pb-2 pl-10 text-[14px]">
    <p class="text-text max-w-[72ch]" data-testid="guild-application-message">
      {#if application.availability !== ''}<span data-testid="guild-application-availability"
          >{copy.availability(application.availability)}{SEP}</span
        >{/if}{application.message === '' ? copy.noMessage : application.message}
    </p>
    {#if facts.length > 0 || parse !== null}
      <p class="text-muted text-[13px]" data-testid="guild-application-sheet">
        {#if parse !== null}<span
            >Best kill <a class={LINK} href={killHref(parse)} data-testid="guild-application-kill"
              >{parse.encounter}</a
            ></span
          >{#if facts.length > 0}{SEP}{/if}{/if}{facts.join(SEP)}
      </p>
    {/if}
    <Disclosure
      bind:open={threadOpen}
      summary={threadToggleLabel(application, threadOpen)}
      summaryTestid={`guild-application-thread-toggle-${application.id}`}
    >
      {#snippet trail()}{#if !threadOpen && applicantReplied(application)}<Tag
            tone="gold"
            testid={`guild-application-replied-${application.id}`}>Applicant replied</Tag
          >{/if}{/snippet}
      <ApplicationThread
        {guildId}
        applicationId={application.id}
        testid={`guild-application-thread-${application.id}`}
      />
    </Disclosure>
  </div>
</div>
