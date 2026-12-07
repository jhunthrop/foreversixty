<!-- web/src/components/SupporterChip.svelte -->
<!-- The Supporter mark: one gold text chip beside a name, the same dim warm border on every
     surface (set inline so no inherited colour can brighten it). Public surfaces show this or
     nothing; it is never drawn on a crest and never links anywhere. -->
<script lang="ts">
  import { sharedPremiumSupporterChip } from '../lib/copy/shared/premium.generated';

  const SUPPORTER_TOOLTIP = 'Supports Forever Sixty';
</script>

<span
  class="text-label text-gold rounded-field shrink-0 border px-2 py-0.5 font-bold"
  style:border-color="var(--color-line)"
  title={SUPPORTER_TOOLTIP}
  data-testid="supporter-chip">{sharedPremiumSupporterChip}</span
>
