// web/src/lib/home/home-layout.ts
// Which home shows before paint (home spec 2026-11-06 §4): the session hint picks the signed-in
// island's place, and this attribute on <html> brings the signed-out page back when /v1/me says
// nobody is signed in after all. global.css reads both.
export const HOME_OUT_ATTR = 'data-home-out';

/** On <html> when the character is Horde: the tier excerpt and "This week" show that faction's
 *  lists (lib/home/home-hero.ts showFaction; set before paint from the current character). */
export const HOME_FACTION_ATTR = 'data-home-faction';

/** On <html> when the signed-in card has no spec to show (no character, a failed read): the card
 *  keeps its message and the class picker shows under it instead of the week and the excerpt. */
export const HOME_MESSAGE_ATTR = 'data-home-message';
