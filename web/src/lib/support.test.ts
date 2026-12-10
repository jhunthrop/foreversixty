// web/src/lib/support.test.ts
// Guild support's pure rules: the level a count of boosts earns, the next level, the badge file,
// the card's frame, the price lines and the "Supported by" names, all from data/support.json.
import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../../data/support.json';
import {
  SUPPORT,
  formatPrice,
  levelFor,
  levelPriceLines,
  nextLevel,
  nextLevelLine,
  progressPercent,
  supportBadgeSrc,
  supportSealDrop,
  type SupportBadgeSize,
  supportFrame,
  supportCardLine,
  supportedBy,
} from './support';
import { replySpeedLine } from './guild/reply-speed';
import { tagError, tagLabel } from './guild/header-api';

describe('support levels', () => {
  it('reads the one config file', () => {
    expect(SUPPORT.priceCents).toBe(config.price_cents);
    expect(SUPPORT.levels).toEqual(config.levels);
  });

  it('earns I at 3, II at 5 and III at 10 boosts', () => {
    expect([0, 2, 3, 4, 5, 9, 10, 40].map(levelFor)).toEqual([0, 0, 1, 1, 2, 2, 3, 3]);
  });

  it('names the next level and the boosts still needed', () => {
    expect(nextLevel(6)).toEqual({ level: 3, boostsNeeded: 4 });
    expect(nextLevel(12)).toBeNull();
    expect(nextLevelLine(6)).toBe('4 more for level III');
    expect(nextLevelLine(10)).toBe('');
  });

  it('summarises the nav card and fills the meter against level III', () => {
    expect(supportCardLine(6)).toBe('6 boosts · 4 more for level III');
    expect(progressPercent(6)).toBe(60);
    expect(progressPercent(25)).toBe(100);
  });

  it('picks the tiny, small or growing seal at twice its size, and none at level 0', () => {
    expect(supportBadgeSrc(0, 40)).toBeNull();
    expect(supportBadgeSrc(2, 24)).toMatch(/\/boost-2-tiny-48\.webp$/);
    expect(supportBadgeSrc(1, 32)).toMatch(/\/boost-1-small-64\.webp$/);
    expect(supportBadgeSrc(3, 40)).toMatch(/\/boost-3-small-80\.webp$/);
    expect(supportBadgeSrc(3, 48)).toMatch(/\/boost-3-large-96\.webp$/);
    expect(supportBadgeSrc(2, 56)).toMatch(/\/boost-2-large-128\.webp$/);
    expect(supportBadgeSrc(2, 72)).toMatch(/\/boost-2-large-256\.webp$/);
    expect(supportBadgeSrc(3, 128)).toMatch(/\/boost-3-large-256\.webp$/);
  });

  it('only ever names a seal file that ships', () => {
    const sizes: SupportBadgeSize[] = [24, 32, 40, 48, 56, 72, 128];
    for (const level of [1, 2, 3]) {
      for (const size of sizes) {
        const src = supportBadgeSrc(level, size);
        expect(src).not.toBeNull();
        expect(existsSync(new URL(`../../public${src}`, import.meta.url)), src ?? '').toBe(true);
        // The retired teal medallions lived at boost-<n>-<px>.webp: no seal may reuse those URLs.
        expect(src).toMatch(/\/boost-\d-(tiny|small|large)-\d+\.webp$/);
      }
    }
  });

  it('frames a card at II and leads at III', () => {
    expect([0, 1, 2, 3].map(supportFrame)).toEqual(['plain', 'plain', 'framed', 'lead']);
  });

  it('prices a level in total', () => {
    expect(formatPrice(350)).toBe('$3.50');
    expect(formatPrice(3500)).toBe('$35');
    expect(levelPriceLines({ level: 1, boosts: 3 })).toEqual(['3 boosts', '$10.50 a month']);
    expect(levelPriceLines({ level: 3, boosts: 10 })).toEqual(['10 boosts', '$35 a month']);
  });

  it('lists four names then "and N more"', () => {
    expect(supportedBy(['a', 'b', 'c', 'd', 'e', 'f'])).toEqual({ shown: ['a', 'b', 'c', 'd'], more: 2 });
    expect(supportedBy(['a', 'b'])).toEqual({ shown: ['a', 'b'], more: 0 });
  });
});

describe('reply speed', () => {
  it('counts hours under 48, else days, and nothing without a figure', () => {
    expect(replySpeedLine(6)).toBe('Usually replies within 6 hours');
    expect(replySpeedLine(1)).toBe('Usually replies within 1 hour');
    expect(replySpeedLine(60)).toBe('Usually replies within 3 days');
    expect(replySpeedLine(40)).toBe('Usually replies within 2 days');
    expect(replySpeedLine(23)).toBe('Usually replies within 23 hours');
    expect(replySpeedLine(null)).toBe('');
  });
});

describe('guild tag', () => {
  it('takes 2 to 5 letters or digits, or nothing', () => {
    expect(tagError('FRV')).toBe('');
    expect(tagError('')).toBe('');
    expect(tagError('A')).not.toBe('');
    expect(tagError('too-long')).not.toBe('');
    expect(tagLabel('FRV')).toBe('<FRV>');
    expect(tagLabel(null)).toBe('');
  });
});

describe('supportSealDrop', () => {
  it('drops a ribboned seal by about a tenth of its size so the disc centres on the text', () => {
    expect(supportSealDrop(1, 24)).toBe(2.5);
    expect(supportSealDrop(2, 72)).toBe(7.5);
    expect(supportSealDrop(3, 32)).toBe(3.5);
  });

  it('leaves the ribbonless large level I seal where it is', () => {
    expect(supportSealDrop(1, 72)).toBe(0);
  });
});
