<!-- web/src/components/ui/Switch.svelte -->
<!-- The on/off control (polish spec 4.2; dark ledger mock 03): `button role="switch" aria-checked`,
     a 48 x 26 track (ui/field.css `.ui-switch`) in a 56 x 44 hit area. Off is a dark inset slot with
     a pewter knob; on is bronze with a gilt knob; focus is the gold ring outside the track. Space and Enter toggle it (a native button); disabled is
     not focusable; `saving` shows the new position at 60 % and ignores presses until the save
     answers. The caller names it with `labelledby` (the row's label) or `label`, and owns the
     state: this component only reports the requested value. -->
<script lang="ts">
  let {
    checked,
    onchange,
    labelledby,
    label,
    describedby,
    disabled = false,
    saving = false,
    testid,
  }: {
    checked: boolean;
    /** The value the press asks for; the caller saves it and passes the answer back as `checked`. */
    onchange: (next: boolean) => void;
    labelledby?: string;
    label?: string;
    describedby?: string;
    disabled?: boolean;
    saving?: boolean;
    testid?: string;
  } = $props();

  function press(): void {
    if (disabled || saving) return;
    onchange(!checked);
  }
</script>

<button
  type="button"
  role="switch"
  aria-checked={checked}
  aria-labelledby={labelledby}
  aria-label={label}
  aria-describedby={describedby}
  aria-busy={saving ? 'true' : undefined}
  {disabled}
  onclick={press}
  data-testid={testid}
  class="-my-[9px] -mr-1 inline-flex h-11 w-[56px] shrink-0 cursor-pointer items-center justify-center rounded-full bg-transparent p-0 outline-none disabled:cursor-not-allowed {saving
    ? 'opacity-60'
    : ''}"
>
  <span
    class="ui-switch motion-reduce:transition-none motion-reduce:after:transition-none"
    data-on={checked ? 'true' : 'false'}
    aria-hidden="true"
  ></span>
</button>
