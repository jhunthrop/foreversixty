import { describe, expect, it } from 'vitest';
import {
  BUTTON_DANGER,
  BUTTON_GHOST,
  BUTTON_MD,
  BUTTON_PRIMARY,
  BUTTON_SECONDARY,
  BUTTON_SM,
  button,
} from './button';

const ALL = [BUTTON_PRIMARY, BUTTON_SECONDARY, BUTTON_GHOST, BUTTON_DANGER];

describe('button recipes', () => {
  it.each(ALL)(
    'every tone shares the label (15 px 600, sentence case), the 3 px radius, the ring and the disabled ink',
    (recipe) => {
      expect(recipe).toContain('button-label');
      expect(recipe).toContain('focus-visible:outline-focus');
      expect(recipe).toContain('focus-visible:outline-offset-2');
      expect(recipe).toMatch(/disabled:not-aria-busy:(text|bg)-/);
      expect(recipe).not.toContain('opacity-45');
      expect(recipe).toContain('disabled:cursor-not-allowed');
      expect(recipe).toContain('gap-2');
      expect(recipe).toContain('rounded-[3px]');
    },
  );

  // The dark ledger (design/specs/2026-12-08-dark-ledger-components.md): the two filled tones
  // are materials in ui/button.css, so their fill, rim, hover and press live there.
  it('primary is the red enamel with cream ink', () => {
    expect(BUTTON_PRIMARY).toContain('ui-enamel ');
    expect(BUTTON_PRIMARY).toContain('text-primary-text');
    expect(BUTTON_PRIMARY).not.toContain('bg-primary ');
  });

  it('secondary is the gilt bronze with cream ink', () => {
    expect(BUTTON_SECONDARY).toContain('ui-gilt-bronze ');
    expect(BUTTON_SECONDARY).toContain('text-primary-text');
    expect(BUTTON_SECONDARY).not.toContain('bg-secondary ');
  });

  it('ghost is gold ink on no ground with 10 px padding', () => {
    expect(BUTTON_GHOST).toContain('text-gold');
    expect(BUTTON_GHOST).toContain('bg-transparent');
    expect(BUTTON_GHOST).toContain('px-[10px]');
    expect(BUTTON_GHOST).toContain('hover:text-gold-hover');
  });

  it('danger is wipe ink on a 40 % wipe hairline, never filled; hover takes the full border', () => {
    expect(BUTTON_DANGER).toContain('text-wipe');
    expect(BUTTON_DANGER).toContain('bg-transparent');
    expect(BUTTON_DANGER).toContain('border-wipe/40');
    expect(BUTTON_DANGER).toContain('hover:border-wipe');
    expect(BUTTON_DANGER).not.toMatch(/bg-wipe/);
  });

  it('no tone keeps the retired gold gradient or a glow', () => {
    for (const recipe of ALL) expect(recipe).not.toMatch(/linear-gradient|glow|shadow-\[0_0_/);
  });

  it('a pressed toggle takes the selected accent edge, on every tone', () => {
    for (const recipe of ALL)
      expect(recipe).toContain(
        'aria-pressed:border-selected-mark aria-pressed:ring-1 aria-pressed:ring-selected-mark',
      );
  });

  it('hover applies only where a pointer can hover', () => {
    for (const recipe of ALL.filter((r) => r !== BUTTON_PRIMARY || true))
      expect(recipe).toContain('[@media(hover:hover)_and_(pointer:fine)]:hover:');
  });

  it('writes each hover class whole, with one hover variant, so Tailwind emits it', () => {
    for (const recipe of ALL) expect(recipe).not.toContain('hover:hover:');
  });

  it('md is 40 px; sm is 40 px until a fine pointer at 1024 and up, then 32 px', () => {
    expect(BUTTON_MD).toBe('h-10');
    expect(BUTTON_SM).toContain('h-10');
    expect(BUTTON_SM).toContain('lg:[@media(pointer:fine)]:h-8');
  });

  it('button() composes a tone and a size, md by default', () => {
    expect(button('danger')).toBe(`${BUTTON_DANGER} ${BUTTON_MD}`);
    expect(button('primary', 'sm')).toBe(`${BUTTON_PRIMARY} ${BUTTON_SM}`);
  });
});
