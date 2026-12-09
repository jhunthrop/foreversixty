import { describe, expect, it } from 'vitest';
import { SEAL } from './seal';
import { FRAME_BOTTOM, FRAME_LEFT, FRAME_RIGHT, FRAME_SLOTS } from '../gear/slots';
import { NAMED_FRAME_PX, PHONE_FRAME_PX, medallionSrc } from './paperdoll-frame';

const STUB_AVATAR = 'https://example.test/avatar.jpg';

describe('the paperdoll frame', () => {
  it('lists the client order: left, right, then the three weapon sockets', () => {
    expect(FRAME_LEFT[0]).toBe('head');
    expect(FRAME_LEFT.at(-1)).toBe('wrist');
    expect(FRAME_RIGHT[0]).toBe('hands');
    expect(FRAME_RIGHT.slice(-2)).toEqual(['trinket1', 'trinket2']);
    expect(FRAME_BOTTOM).toEqual(['main_hand', 'off_hand', 'ranged']);
    expect(FRAME_SLOTS).toHaveLength(19);
  });

  it('names its sockets from 860 px and lists them under the frame below 440 px', () => {
    expect(NAMED_FRAME_PX).toBe(860);
    expect(PHONE_FRAME_PX).toBe(440);
  });

  it('shows the Battle.net head render, else the painted seal, and the seal when the render fails', () => {
    expect(medallionSrc(STUB_AVATAR)).toBe(STUB_AVATAR);
    expect(medallionSrc(null)).toBe(SEAL.painted256);
    expect(medallionSrc('')).toBe(SEAL.painted256);
    expect(medallionSrc(STUB_AVATAR, true)).toBe(SEAL.painted256);
  });
});
