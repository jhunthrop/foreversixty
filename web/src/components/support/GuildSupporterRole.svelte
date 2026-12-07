<!-- web/src/components/support/GuildSupporterRole.svelte -->
<!-- Guild settings: the Discord Supporter role (PUT /v1/guilds/{id}/support/discord-role), a role id
     like the recruit role on the recruiting card (the same 17 to 20 digit rule). The bot gives it to a
     supporter whose Discord is linked and takes it back when their support ends. Nothing shows where
     the deployment offers no support. Utilities only: the settings tab is a lazy chunk. -->
<script lang="ts">
  import { roleIdError } from '../../lib/guild/applications-view';
  import { GuildApiError, GUILD_API_FAILED } from '../../lib/guild/api';
  import { fetchGuildSupport, setSupporterRole } from '../../lib/support-api';
  import Button from '../ui/Button.svelte';
  import Field from '../ui/Field.svelte';
  import Section from '../ui/Section.svelte';

  let { guildId, frozen = false }: { guildId: number; frozen?: boolean } = $props();

  let available = $state(false);
  let roleId = $state('');
  let saving = $state(false);
  let line = $state<{ ok: boolean; text: string } | null>(null);
  const error = $derived(roleIdError(roleId));

  $effect(() => {
    const id = guildId;
    let live = true;
    fetchGuildSupport(id)
      .then((view) => {
        if (!live || view === null) return;
        available = true;
        roleId = view.supporter_role_id ?? '';
      })
      .catch(() => undefined);
    return () => {
      live = false;
    };
  });

  async function save(event: SubmitEvent): Promise<void> {
    event.preventDefault();
    saving = true;
    line = null;
    try {
      const saved = await setSupporterRole(guildId, roleId.trim());
      line = { ok: true, text: saved === '' ? 'Supporter role cleared.' : 'Supporter role saved.' };
    } catch (thrown) {
      line = { ok: false, text: thrown instanceof GuildApiError ? thrown.message : GUILD_API_FAILED };
    } finally {
      saving = false;
    }
  }
</script>

{#if available}
  <Section title="Supporter role" panel testid="guild-supporter-role">
    <form class="flex flex-col gap-3" onsubmit={(event) => void save(event)}>
      <Field
        id="guild-supporter-role-id"
        label="Discord role id"
        inputmode="numeric"
        hint="Our bot gives this role to members who support the guild and have linked Discord. Leave it empty for none."
        error={error === '' ? undefined : error}
        bind:value={roleId}
        testid="guild-supporter-role-input"
      />
      <div class="flex flex-wrap items-center gap-3">
        <Button
          tone="primary"
          type="submit"
          busy={saving}
          disabled={frozen || saving || error !== ''}
          testid="guild-supporter-role-save">Save</Button
        >
        {#if line !== null}
          <span class="text-[13px] {line.ok ? 'text-kill' : 'text-wipe'}" role={line.ok ? 'status' : 'alert'}
            >{line.text}</span
          >
        {/if}
      </div>
    </form>
  </Section>
{/if}
