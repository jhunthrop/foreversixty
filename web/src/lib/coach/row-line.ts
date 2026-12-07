// web/src/lib/coach/row-line.ts
// What the row strip says for a settled `line=1` answer (experience spec 3.2 and 8.2). Pure, so
// the strip and its tests share one decision. `null` renders nothing. The strip never collapses:
// every settled answer but "not reviewable" has a line, and the slot is reserved at its tallest.
import { coachCopy, fill } from './copy';
import type { CoachFull, CoachTeaser } from './types';

/** The strip's reserved height before any answer (spec 3.2 and 7): 52 px on phone, 36 px on desktop. */
export const STRIP_RESERVE = 'min-h-[52px] md:min-h-9';

/** What the strip is doing: waiting on the answer, showing a line, or offering a retry. */
export type StripPhase = 'loading' | 'line' | 'error';

export interface RowLine {
  /** The muted lead, when the line has a title in `--strong` after it. */
  lead: string;
  /** The strong title; empty when the line is a plain sentence. */
  title: string;
  /** The first spell, for the 20 px icon before the title. */
  spellId: number | null;
}

const count = (n: number, one: string, many: string): string => (n === 1 ? one : fill(many, { n }));

function plain(text: string): RowLine {
  return { lead: text, title: '', spellId: null };
}

/** A teaser answer (an older API) reads as the full line does: the count, or the first title. */
function teaserLine(answer: CoachTeaser): RowLine | null {
  if (answer.status !== 'ready') return null;
  const { finding_count: n, fix_first: first } = answer;
  if (n === 0) return plain(coachCopy.rowClean);
  if (first === null) return plain(count(n, coachCopy.rowNoFirstOne, coachCopy.rowNoFirst));
  const [lead = ''] = coachCopy.rowFixFirst.split('{title}');
  return { lead, title: first.title, spellId: first.spell_id };
}

function fullLine(answer: CoachFull): RowLine | null {
  if (answer.status !== 'ready' && answer.status !== 'writing') return null;
  const first = answer.review.fixFirst;
  if (first === null) {
    const findings = answer.review.thenFix.length;
    if (findings === 0) return plain(coachCopy.rowClean);
    return plain(count(findings, coachCopy.rowNoFirstOne, coachCopy.rowNoFirst));
  }
  const [lead = ''] = coachCopy.rowFixFirst.split('{title}');
  const firstSpell = first.anchors
    .map((id) => answer.anchors[id]?.spell_id)
    .find((spell): spell is number => spell !== undefined);
  return { lead, title: first.title, spellId: firstSpell ?? null };
}

/**
 * `fallbackSpec` is the roster's class label, for an answer that carries no spec (a teaser from an
 * API that does not send one yet).
 */
export function rowLineFor(answer: CoachFull | CoachTeaser | null, fallbackSpec = ''): RowLine | null {
  if (answer === null) return null;
  if (answer.status === 'preparing') {
    const spec = answer.spec !== undefined && answer.spec !== '' ? answer.spec : fallbackSpec;
    return plain(fill(coachCopy.rowPreparing, { Spec: spec }));
  }
  return answer.access === 'teaser' ? teaserLine(answer) : fullLine(answer);
}
