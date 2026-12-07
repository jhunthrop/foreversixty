<!-- web/src/components/shell/NavSheet.svelte -->
<!-- The top bar's Menu button below 1024 (plan 2026-12-06-left-nav-shell.md, top bar spec 8.2): it
     opens the side nav itself as a modal drawer, so the one account control and the one guild island serve
     every width. Open, the page column is inert (focus stays in the sheet), Escape and the
     sheet's close button close it and focus returns here; reduced motion drops the slide
     (styles/shell.css). -->
<script lang="ts">
  import { tick } from 'svelte';
  import Icon from '../ui/Icon.svelte';
  import { ICON_MENU } from '../../lib/ui/ui-icons';
  import { topbarCopy } from '../../lib/topbar/copy';
  import { NAV_OPEN_ATTRIBUTE, PHONE_QUERY, SHELL_NAV_ID, SHELL_PAGE_ID } from '../../lib/shell/config';

  let open = $state(false);
  let trigger: HTMLButtonElement | undefined = $state();

  function setOpen(next: boolean, returnFocus: boolean): void {
    open = next;
    const nav = document.getElementById(SHELL_NAV_ID);
    document.documentElement.toggleAttribute(NAV_OPEN_ATTRIBUTE, next);
    document.getElementById(SHELL_PAGE_ID)?.toggleAttribute('inert', next);
    nav?.setAttribute('aria-modal', String(next));
    if (next) nav?.setAttribute('role', 'dialog');
    else nav?.removeAttribute('role');
    // Focus moves to the close button unless it is already in the sheet.
    if (next)
      void tick().then(() => {
        if (nav?.contains(document.activeElement) !== true)
          nav?.querySelector<HTMLElement>('[data-nav-close]')?.focus();
      });
    else if (returnFocus) trigger?.focus();
  }

  $effect(() => {
    const nav = document.getElementById(SHELL_NAV_ID);
    const close = nav?.querySelector<HTMLButtonElement>('[data-nav-close]');
    const onClose = (): void => setOpen(false, true);
    const onKeydown = (event: KeyboardEvent): void => {
      if (event.key === 'Escape' && open) setOpen(false, true);
    };
    const query = window.matchMedia(PHONE_QUERY);
    const onWidth = (event: MediaQueryListEvent): void => {
      if (!event.matches && open) setOpen(false, false);
    };
    close?.addEventListener('click', onClose);
    document.addEventListener('keydown', onKeydown);
    query.addEventListener('change', onWidth);
    return () => {
      close?.removeEventListener('click', onClose);
      document.removeEventListener('keydown', onKeydown);
      query.removeEventListener('change', onWidth);
    };
  });
</script>

<button
  type="button"
  class="tb-btn"
  aria-label={topbarCopy.menu}
  aria-expanded={open}
  aria-controls={SHELL_NAV_ID}
  data-testid="menu-button"
  bind:this={trigger}
  onclick={() => setOpen(!open, false)}
>
  <Icon icon={ICON_MENU} size={22} />
</button>
