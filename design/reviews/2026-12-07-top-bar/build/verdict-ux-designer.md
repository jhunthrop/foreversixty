SHIP

# Top bar, built site: UX designer verdict, 2026-12-07

Reviewed on the rendered captures in this folder against `design/specs/2026-12-07-top-bar.md` and my mock verdicts. All 28 PNGs opened. No must-fix item. Should-fix items are listed for the next pass.

## Capture defect (process, not the build)

- `compare-*.png` (all six) render as two empty dark frames with broken-image icons. The side-by-side with the mock could not be read from them. I compared each build capture to the spec and the approved mock by region instead. Re-shoot the six before the pack is filed (the owner's side-by-side rule).

## Region by region

- Bar, 1440 (`guild-1440`): Search 360 at the content edge, Next raid, blue Boost "Level II" with the meter, Messages 1, Notifications 3, divider, account with the chevron on the content edge. Order and tokens match 4.1 to 4.5. Pass.
- Nav fit: `guild-1440` has Settings with 170 px clear; `guild-1440x900` has Settings as the last row at y 800 with nothing clipped. Round 1 must-fix stays resolved on the real page.
- 1024: rail, Search 280, no Next raid, "Level II" without its meter, account without line two. Pass. 2000: contents sit in the centred frame, account chevron on the content edge. Pass.
- Home, member: Boost reads "Level II" with a meter (this fixture member supports); `boost-open-not-supporting` reads "Boost" and the blue "Boost Olympus XXVII" with "$3.50 a month". Both states correct.
- Panels: bell, Messages, Boost (both viewers), typeahead, loading, error and empty all start at y 64, 8 px under the bar. Pass.
- Bell: Next raid pinned row, folded Hyjal row with the late change and "and 1 earlier update", tab counts, left unread bar only, class-coloured names, quality-coloured item, ringed crest for Merrowyn, "Notification settings" footer. Matches 5.1. Empty omits Mark all read; error and loading copy match 5.4.
- Messages: crest, class-coloured name, status column, unread pill, "You:" prefix, "All applications" footer for officers; empty is one line with no footer. Pass.
- Boost popover: header badge, track with ticks (fill ends at 60 percent), perks, Supported by, "You give 1 boost / Change", footer. Pass.
- Search: two groups, ringed crests, level badge, 440 wide. Pass.
- Phone: bell pill 4 = 3 + 1; one sheet with the tab row and Mark all read on it; the drawer's support card sits under the guild's door; search sheet with close. Pass.

## My r2 should-fix items

1. Focus ring and tooltip on the same control: fixed (`focus-messages-1440`).
2. Count pills at 18 px: fixed (measured 18 px tall in `guild-1440`).
3. "Hide from the bar" contrast: fixed, now full-contrast text.
4. Phone double counts: unchanged and accepted (tab counts explain the 4).
5. Preview truncation: reads as a clean cut at width in both Messages shots; accepted.
6. Missing build shots: focused panel row present (`focus-panel-row-1440`); panel at 2000 and the typeahead keyboard walk still absent.

## Should fix (not blocking)

1. `bell-open-member-1280`: the member's bell shows Merrowyn's application and the raid-readiness alert, and the tab counts (All 2) do not match the five rows. Spec 5.1 says a member sees no officer rows. The shell code does not filter, so this is the fixture serving officer rows to a member. Give the member fixture its own rows and re-shoot, so the capture proves the spec.
2. `bell-99plus-1440`: "Show older" is not visible under the list although the INDEX says it is. Either the fixture holds fewer than 30 rows or the control is missing. Re-shoot with a full first page.
3. Search footer reads "All results for Ember"; spec 4.2 says "Enter looks up characters named {query}". Use the spec copy or record the change in the spec.
4. Bell body text wraps with a one-word orphan ("out.", "in).", "level") because the time column reserves width. Let the body run under the time on its second line, or widen the panel text measure.
5. Tab counts in the bell are small and sit at the baseline's upper edge; raise them to the 12.5 tabular size the spec names so they read as numbers, not footnotes.
6. Still to attach: a panel open at 2000 and a typeahead keyboard-walk capture (selected row with the accent bar).

## Checklist

- [x] Side nav fits 1074 and 900 tall, Settings last, nothing scrolls.
- [x] Panels open 8 px under the bar.
- [x] No section link in the bar.
- [x] Counts 0, 3, 99+; phone pill is the sum.
- [x] One unread signal, the left bar.
- [x] Ringed crests everywhere, no crown.
- [x] Bell and envelope differ at 21 px.
- [x] Focus ring on bar controls and panel rows.
- [x] Loading, error, empty drawn.
- [ ] Member bell proves "no officer rows" (should fix 1).
- [ ] Show older shown (should fix 2).
- [ ] compare-*.png readable (capture defect).
