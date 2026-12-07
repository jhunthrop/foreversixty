<!-- web/src/components/claim/ClaimMemberHandoff.svelte -->
<!-- Spec 2026-10-27 §6.2: a member cannot claim, so the page hands them the link to send the
     guild master: the sentence and a copy field holding this page's URL. -->
<script lang="ts">
  import { claimHandoffCopy } from '../../lib/guild/claim-handoff';
  import { guildClaimCopy } from '../../lib/guild/copy';
  import CopyLinkField from '../ui/CopyLinkField.svelte';

  let { guildName, url }: { guildName: string; url: string } = $props();
</script>

<div class="flex flex-col gap-3" data-testid="guild-claim-not-eligible">
  <p class="text-[14px]">{guildClaimCopy.memberHandoff(guildName)}</p>
  <!-- A URL is about 430 px of mono text: the field stops at 640 rather than spanning the page. -->
  <div class="max-w-[640px]">
    <CopyLinkField
      {url}
      label={claimHandoffCopy.labelGuildMaster(guildName)}
      shareTitle={claimHandoffCopy.shareTitle(guildName)}
      testid="guild-claim-handoff"
      labelVisible={false}
      phoneFullWidth
    />
  </div>
</div>
