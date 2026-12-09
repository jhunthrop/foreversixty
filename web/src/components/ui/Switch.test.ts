// The Switch's markup per state. The vitest config renders components on Svelte's server entry,
// so a press cannot be simulated here: the Space key, the press and the saving round trip are
// proved in Playwright (tests/e2e/ui-components.spec.ts), where axe also runs.
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import Switch from './Switch.svelte';

function tag(props: Record<string, unknown>): string {
  const body = render(Switch, {
    props: { checked: false, onchange: () => {}, label: 'Post', ...props },
  }).body;
  return /<button[^>]*>/.exec(body)?.[0] ?? '';
}

describe('Switch', () => {
  it('is a button with role switch, named by its label', () => {
    const button = tag({});
    expect(button).toContain('type="button"');
    expect(button).toContain('role="switch"');
    expect(button).toContain('aria-label="Post"');
  });

  it('names itself by the row label when given labelledby', () => {
    const button = tag({ label: undefined, labelledby: 'row-label' });
    expect(button).toContain('aria-labelledby="row-label"');
    expect(button).not.toContain('aria-label=');
  });

  it('announces off and on through aria-checked', () => {
    expect(tag({ checked: false })).toContain('aria-checked="false"');
    expect(tag({ checked: true })).toContain('aria-checked="true"');
  });

  it('draws the ledger track (ui/field.css .ui-switch): on and off by data-on, never oxblood', () => {
    const on = render(Switch, { props: { checked: true, onchange: () => {}, label: 'x' } }).body;
    const off = render(Switch, { props: { checked: false, onchange: () => {}, label: 'x' } }).body;
    expect(on).toContain('ui-switch');
    expect(on).toContain('data-on="true"');
    expect(off).toContain('data-on="false"');
  });

  it('has a hit area at least 44 px tall around the 48 x 26 track', () => {
    const body = render(Switch, { props: { checked: false, onchange: () => {}, label: 'x' } }).body;
    expect(body).toMatch(/<button[^>]*class="[^"]*\bh-11 w-\[56px\]/);
  });

  it('disabled is a real disabled button, so it leaves the tab order', () => {
    const button = tag({ disabled: true });
    expect(button).toContain('disabled=""');
  });
  it('saving is busy and shows at 60 %, still focusable', () => {
    const button = tag({ saving: true });
    expect(button).toContain('aria-busy="true"');
    expect(button).toContain('opacity-60');
    expect(button).not.toContain('disabled=""');
  });

  it('is not busy at rest and carries its testid and description', () => {
    const button = tag({ testid: 'sw', describedby: 'help' });
    expect(button).not.toContain('aria-busy');
    expect(button).toContain('data-testid="sw"');
    expect(button).toContain('aria-describedby="help"');
  });

  it('does not move the knob under reduced motion', () => {
    const body = render(Switch, { props: { checked: true, onchange: () => {}, label: 'x' } }).body;
    expect(body).toContain('motion-reduce:transition-none');
  });
});
