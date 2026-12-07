import { describe, expect, it, vi } from 'vitest';
import activeBuild from '../../data/active-build.json';
import { CRASH_LINE_BYTES, CRASH_STACK_LINES, createCrashReporter, crashReportFor } from './crash-report';
import { ENGINE_VERSION } from './version';

const PANIC = [
  'combine: part 0 failed: adapter: the engine reported an error: runtime error: invalid memory address or nil pointer dereference',
  'Stack Trace:',
  'goroutine 14766 [running]:',
  'runtime/debug.Stack()',
  '\t/opt/go/src/runtime/debug/stack.go:26 +0x64',
  'github.com/wowsims/classic/sim/hunter.init.1.func7.1(...)',
].join('\n');

describe('crashReportFor', () => {
  it('names the spec, preset, build and engine beside the panic and its frames', () => {
    expect(crashReportFor(PANIC, { spec: 'hunter-beast-mastery', preset: 'bare' })).toEqual({
      spec: 'hunter-beast-mastery',
      preset: 'bare',
      build: activeBuild.build,
      engine_version: ENGINE_VERSION,
      stack: PANIC.split('\n'),
    });
  });

  it('sends an empty preset for Custom, which names none', () => {
    expect(crashReportFor(PANIC, { spec: 'mage-fire' })?.preset).toBe('');
  });

  it('is null for every failure that is not a panic: those already say what to change', () => {
    expect(crashReportFor('request: unknown buff: "battle-shout"', { spec: 'warrior-fury' })).toBeNull();
    expect(crashReportFor('', { spec: 'warrior-fury' })).toBeNull();
  });

  it(`keeps the first ${CRASH_STACK_LINES} lines, each at most ${CRASH_LINE_BYTES} bytes`, () => {
    const long = `${'é'.repeat(CRASH_LINE_BYTES)}`;
    const dump = [PANIC, long, ...Array.from({ length: 80 }, (_, i) => `frame ${i}`)].join('\n');
    const stack = crashReportFor(dump, { spec: 'warrior-fury' })?.stack ?? [];
    expect(stack).toHaveLength(CRASH_STACK_LINES);
    expect(stack[0]).toBe(PANIC.split('\n')[0]);
    for (const line of stack)
      expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(CRASH_LINE_BYTES);
  });
});

describe('createCrashReporter', () => {
  it('sends a panic once, however often the same character crashes again', () => {
    const send = vi.fn(() => Promise.resolve());
    const report = createCrashReporter(send);
    report(PANIC, { spec: 'hunter-beast-mastery', preset: 'bare' });
    report(PANIC, { spec: 'hunter-beast-mastery', preset: 'bare' });
    report(PANIC, { spec: 'hunter-beast-mastery', preset: 'raid' });
    expect(send).toHaveBeenCalledTimes(2);
  });

  it('sends nothing for a failure that is not a panic', () => {
    const send = vi.fn(() => Promise.resolve());
    createCrashReporter(send)('request: unknown buff: "battle-shout"', { spec: 'warrior-fury' });
    expect(send).not.toHaveBeenCalled();
  });

  it('never lets a failed report reach the run it describes', async () => {
    const send = vi.fn(() => Promise.reject(new Error('offline')));
    expect(() => createCrashReporter(send)(PANIC, { spec: 'warrior-fury' })).not.toThrow();
    await Promise.resolve();
    expect(send).toHaveBeenCalledTimes(1);
  });
});
