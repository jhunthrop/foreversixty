<!-- web/src/components/ui/BarPopover.svelte -->
<!-- The top bar's one popover (spec 2026-12-07-top-bar.md section 5, tenet 10: a new shared
     control): the bell, Messages, the support popover and the phone sheet all open here. A
     non-modal dialog on the overlay surface (ui/overlay.css, the Plate's look), its top 8 px under
     the bar whatever the anchor's height, its right edge on the anchor's right edge (`end`) or its
     left edge on the anchor's left (`start`), clamped 8 px inside the window. Below 1024 it is a
     full-height sheet under the bar and the page behind it is inert. One overlay open at a time
     (lib/ui/overlay.ts); Escape closes and returns focus to the anchor; a click outside closes
     without moving focus; Tab past the panel's last control closes it. Opening moves focus to the
     panel's heading (`headingId`). Placement: lib/ui/bar-popover.ts; look: ui/bar-popover.css. -->
<script lang="ts">
  import type { Snippet } from 'svelte';
  import { tick } from 'svelte';
  import { claimOverlay } from '../../lib/ui/overlay';
  import { barPopoverBox, setPageInert, type BarAlign } from '../../lib/ui/bar-popover';
  import { PHONE_QUERY } from '../../lib/shell/config';

  let {
    anchor,
    align = 'end',
    width = 400,
    headingId,
    onclose,
    testid,
    children,
  }: {
    /** The bar control that opened it: placement, outside clicks and focus on Escape. */
    anchor: HTMLElement;
    align?: BarAlign;
    width?: number;
    /** The id of the panel's heading: the dialog's name and where focus lands on open. */
    headingId: string;
    /** `returnFocus` is true for Escape, false for a click outside or Tab out. */
    onclose: (returnFocus: boolean) => void;
    testid?: string;
    children: Snippet;
  } = $props();

  let panel: HTMLElement | undefined = $state();
  let sheet = $state(false);
  let box = $state({ left: 0, width: 400 });

  function place(): void {
    sheet = window.matchMedia(PHONE_QUERY).matches;
    box = barPopoverBox(anchor.getBoundingClientRect(), window.innerWidth, width, align);
  }

  $effect(() => {
    place();
    const release = claimOverlay(() => onclose(false));
    const onKeydown = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      event.preventDefault();
      onclose(true);
    };
    const onPointerDown = (event: PointerEvent): void => {
      const target = event.target;
      if (!(target instanceof Node) || panel?.contains(target) || anchor.contains(target)) return;
      onclose(false);
    };
    document.addEventListener('keydown', onKeydown);
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('resize', place);
    void tick().then(() => document.getElementById(headingId)?.focus({ preventScroll: true }));
    return () => {
      release();
      document.removeEventListener('keydown', onKeydown);
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('resize', place);
    };
  });

  $effect(() => {
    if (!sheet) return;
    setPageInert(true);
    return () => setPageInert(false);
  });

  function onFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (!(next instanceof Node) || panel?.contains(next) || anchor.contains(next)) return;
    onclose(false);
  }
</script>

<div
  bind:this={panel}
  class="ui-overlay bar-popover"
  class:is-sheet={sheet}
  data-kind="menu"
  role="dialog"
  aria-modal="false"
  aria-labelledby={headingId}
  data-testid={testid}
  style:left={sheet ? undefined : `${box.left}px`}
  style:width={sheet ? undefined : `${box.width}px`}
  onfocusout={onFocusOut}
>
  {@render children()}
</div>
