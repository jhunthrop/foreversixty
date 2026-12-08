// @vitest-environment jsdom
import { afterEach, describe, expect, it } from 'vitest';
import { CONTROL_BAR_EVENT } from '../ui/control-bar';
import { mountPageStyle, styleHeadScript, styleRegionCss } from './page-style';

const PAGE = { spec: 'hunter-survival', fallback: 'melee', ids: ['melee', 'weave'] };

function runHead(search: string): string | null {
  window.history.replaceState(null, '', `/guides/hunter/survival${search}`);
  document.documentElement.removeAttribute('data-style');
  new Function(styleHeadScript(PAGE))();
  return document.documentElement.getAttribute('data-style');
}

afterEach(() => {
  localStorage.clear();
  document.body.innerHTML = '';
  document.documentElement.removeAttribute('data-style');
});

describe('styleHeadScript (before first paint)', () => {
  it('takes the URL first, then the guest choice, then the default', () => {
    localStorage.setItem('fs.style.hunter-survival', 'melee');
    expect(runHead('?style=weave')).toBe('weave');
    localStorage.setItem('fs.style.hunter-survival', 'weave');
    expect(runHead('')).toBe('weave');
    localStorage.clear();
    expect(runHead('')).toBe('melee');
  });

  it('ignores a style the page does not render', () => {
    expect(runHead('?style=ranged')).toBe('melee');
  });
});

describe('styleRegionCss', () => {
  it('hides each region outside its own style, the default with no attribute set', () => {
    expect(styleRegionCss(PAGE)).toBe(
      "html[data-style]:not([data-style='melee']) [data-style-only='melee']{display:none}\n" +
        "html:not([data-style='weave']) [data-style-only='weave']{display:none}",
    );
  });
});

describe('mountPageStyle', () => {
  it('checks the chosen radio, then follows a press and stores it', () => {
    document.body.innerHTML = `
      <nav data-control-bar><button data-control-bar-toggle><span>Survival Hunter</span></button>
        <div role="radiogroup" data-param="style">
          <a role="radio" data-value="melee" aria-checked="true"></a>
          <a role="radio" data-value="weave" aria-checked="false"></a>
        </div></nav>`;
    document.documentElement.setAttribute('data-style', 'weave');
    mountPageStyle({ ...PAGE, summary: 'Survival Hunter', labels: { melee: 'Melee', weave: 'Weave' } });
    const weave = document.querySelector('[data-value="weave"]')!;
    expect(weave.getAttribute('aria-checked')).toBe('true');
    expect(document.querySelector('[data-control-bar-toggle] > span')!.textContent).toBe(
      'Survival Hunter · Weave',
    );
    document.dispatchEvent(
      new CustomEvent(CONTROL_BAR_EVENT, { detail: { param: 'style', value: 'melee' } }),
    );
    expect(document.documentElement.getAttribute('data-style')).toBe('melee');
    expect(localStorage.getItem('fs.style.hunter-survival')).toBe('melee');
    expect(document.querySelector('[data-control-bar-toggle] > span')!.textContent).toBe('Survival Hunter');
  });
});
