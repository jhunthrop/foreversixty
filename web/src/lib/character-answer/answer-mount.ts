// web/src/lib/character-answer/answer-mount.ts
// Paints the signed-in answer into ui/CharacterAnswer's markup (the 404 mounts it), and marks
// the header character's spec row on /bis. Plain DOM: no island above the fold.
import { ANSWER_CREST_PX, paintCrest } from '../class-crest';
import { classColorVar } from '../report/format';
import { answerDetail, type CharacterAnswer } from './answer';

type Field = 'crest' | 'name' | 'detail' | 'who' | 'links' | 'message' | 'action';

function fieldOf(root: HTMLElement): (name: Field) => HTMLElement {
  return (name) => {
    const node = root.querySelector<HTMLElement>(`[data-field="${name}"]`);
    if (node === null) throw new Error(`character answer: no [data-field="${name}"]`);
    return node;
  };
}

function linkNode(label: string, href: string, testid: string): HTMLAnchorElement {
  const link = document.createElement('a');
  link.href = href;
  link.textContent = label;
  link.dataset.testid = testid;
  link.className = 'character-answer-link';
  return link;
}

function openCharacterSelector(): void {
  const trigger = [...document.querySelectorAll<HTMLElement>('[data-testid="character-selector"]')].find(
    (node) => node.offsetParent !== null,
  );
  trigger?.click();
}

/** Paints one answer into `root`; returns what the action button should do. */
export function paintCharacterAnswer(root: HTMLElement, answer: CharacterAnswer, retry: () => void): void {
  const field = fieldOf(root);
  root.dataset.state = answer.state;
  root.hidden = answer.state === 'hidden';
  const body = root.querySelector<HTMLElement>('[data-answer-body]');
  const skeleton = root.querySelector<HTMLElement>('[data-answer-skeleton]');
  if (skeleton !== null) skeleton.hidden = true;
  if (body !== null) body.hidden = false;
  const ready = answer.state === 'ready';
  field('who').hidden = !ready;
  field('links').hidden = !(ready || answer.state === 'none');
  field('message').hidden = ready || answer.state === 'hidden';
  field('action').hidden = !(answer.state === 'unknown' || answer.state === 'error');
  field('links').replaceChildren();
  if (answer.state === 'ready') {
    const { character } = answer;
    paintCrest(field('crest') as HTMLImageElement, character.className, ANSWER_CREST_PX);
    field('name').textContent = character.name;
    field('name').style.color = classColorVar(character.className);
    field('detail').textContent = answerDetail(character.level, character.identity, character.className);
    field('links').append(
      ...answer.links.map((link, i) => linkNode(link.label, link.href, `character-answer-link-${i}`)),
    );
  } else if (answer.state === 'none') {
    field('message').textContent = answer.message;
    field('links').append(linkNode(`${answer.link.label} ›`, answer.link.href, 'character-answer-link-0'));
  } else if (answer.state === 'unknown') {
    field('message').textContent = answer.message;
    field('action').textContent = `${answer.linkLabel} ›`;
    field('action').onclick = openCharacterSelector;
  } else if (answer.state === 'error') {
    field('message').textContent = answer.message;
    field('action').textContent = answer.retry;
    field('action').onclick = retry;
  }
  if (answer.state === 'error') field('message').setAttribute('role', 'alert');
  else field('message').removeAttribute('role');
}

/** Marks the header character's spec row on /bis (gold ground, bar, "Yours"); every other row
 *  is unmarked. `prefix` is the rows' testid before the `<class>/<spec>` key
 *  (components/bis/SpecRow.astro). */
export function markSpecRows(scope: ParentNode, key: string | undefined, prefix: string): void {
  for (const row of scope.querySelectorAll<HTMLElement>(`[data-testid^="${prefix}"]`)) {
    const mine = key !== undefined && row.dataset.testid === `${prefix}${key}`;
    if (mine) row.setAttribute('aria-current', 'true');
    else row.removeAttribute('aria-current');
    const tag = row.querySelector<HTMLElement>('[data-your-spec]');
    if (tag !== null) tag.hidden = !mine;
  }
}
