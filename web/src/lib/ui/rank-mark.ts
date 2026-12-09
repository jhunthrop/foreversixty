// web/src/lib/ui/rank-mark.ts
// Marks the player's own row on a server-rendered rank list (ui/RankRow.svelte, book spec 3.5):
// aria-current and its visually hidden "You" on the row whose `data-rank-key` matches, cleared on
// every other. The tier list and Home's tier excerpt both mark rows after the account answers.
export function markOwnRow(root: ParentNode, key: string | undefined): void {
  for (const row of root.querySelectorAll<HTMLElement>('[data-rank-key]')) {
    const own = key !== undefined && row.dataset.rankKey === key;
    if (own) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
    const you = row.querySelector<HTMLElement>('[data-rr-you]');
    if (you !== null) you.hidden = !own;
  }
}
