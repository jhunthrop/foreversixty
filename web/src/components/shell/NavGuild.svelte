<!-- web/src/components/shell/NavGuild.svelte -->
<!-- The viewer's guild in the side nav (plan 2026-12-06-left-nav-shell.md Task 3): its crest and
     name as a door to the guild page, then its sub-pages (lib/nav.ts GUILD_PAGES, Settings for
     officers only) on the indented hairline, the one the address names current. Nothing signed
     out or without a guild. It reads the cached `/v1/me` through the same query the character
     selector uses (one request through the client cache) and follows the current character.
     `support` is the slot for the guild's support card; left empty it draws SupportProgress from the
     guild's support read (lib/support-api.ts), and a deployment without support (404) shows neither
     the card nor the Support page. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { ME_QUERY_VERSION, ME_TTL_MS, fetchMeOnce, meKey, type Me } from '../../lib/account/api';
  import { createQueryState } from '../../lib/data/query.svelte';
  import { onCurrentCharacterChange, readCurrent, type CurrentCharacter } from '../../lib/current-character';
  import { API_BASE_URL } from '../../lib/planner/config';
  import { navGuildOf, type NavGuildView } from '../../lib/shell/nav-guild';
  import NavGuildPages from './NavGuildPages.svelte';
  import SupportProgress from '../support/SupportProgress.svelte';
  import { fetchGuildSupport, type SupportView } from '../../lib/support-api';

  let { support }: { support?: Snippet<[NavGuildView]> } = $props();

  const session = createQueryState<Me | null>(meKey(API_BASE_URL), () => fetchMeOnce(), {
    scope: 'private',
    ttlMs: ME_TTL_MS,
    version: ME_QUERY_VERSION,
  });

  let pointer = $state<CurrentCharacter | null>(null);
  let pathname = $state('');
  let hash = $state('');

  $effect(() => {
    const read = (): void => {
      pointer = readCurrent();
    };
    const readAddress = (): void => {
      pathname = window.location.pathname;
      hash = window.location.hash;
    };
    read();
    readAddress();
    window.addEventListener('hashchange', readAddress);
    const stop = onCurrentCharacterChange(read);
    return () => {
      window.removeEventListener('hashchange', readAddress);
      stop();
    };
  });

  const view = $derived(session.status === 'ready' ? navGuildOf(session.data, pointer) : null);
  const guildId = $derived(view?.id ?? null);

  let supportView = $state<SupportView | null>(null);
  let supportStatus = $state<'loading' | 'ready' | 'error'>('loading');
  $effect(() => {
    const id = guildId;
    supportView = null;
    supportStatus = 'loading';
    if (id === null) return;
    let live = true;
    fetchGuildSupport(id)
      .then((next) => {
        if (!live) return;
        supportView = next;
        supportStatus = 'ready';
      })
      // A failed read shows no card; the nav itself never fails for it.
      .catch(() => {
        if (live) supportStatus = 'error';
      });
    return () => {
      live = false;
    };
  });
</script>

{#snippet supportCard(nav: NavGuildView)}
  <SupportProgress href={nav.href} guildName={nav.name} status={supportStatus} view={supportView} />
{/snippet}

{#if view !== null}
  <NavGuildPages {view} {pathname} {hash} support={support ?? supportCard} supportOn={supportView !== null} />
{/if}
