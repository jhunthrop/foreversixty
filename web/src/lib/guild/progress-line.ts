// web/src/lib/guild/progress-line.ts
// The one progress line every guild surface prints (directory cards, Top guilds, the Overview's
// Last raid): the raid named, then how far. Its own module so light islands read it without the
// directory's client.

/** "Onyxia's Lair 1/1": the raid the guild has the most kills in, then how far ("3/10 bosses down"
 *  with no raid named); "" before the first kill or without a tier. */
export function progressLine(raid: string, down: number, total: number): string {
  if (down <= 0 || total <= 0) return '';
  return raid === '' ? `${down}/${total} bosses down` : `${raid} ${down}/${total}`;
}
