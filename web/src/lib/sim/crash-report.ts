// web/src/lib/sim/crash-report.ts
// A browser sim the engine panicked on, reported to the API (POST /v1/sims/crashes) so the
// next crash names itself. The page shows the player one sentence (simCopy.engineCrashed);
// the goroutine dump behind it used to stay in their tab, and a crash on a character nobody
// could name could not be reproduced.
//
// The report says what ran and how it failed, never who ran it: the spec, the preset, the
// build, the engine sha and the first lines of the dump. No character, gear or account, and
// it is sent without credentials.
import activeBuild from '../../data/active-build.json';
import { reportSimCrash } from './api';
import { isEnginePanic } from './engine-error';
import type { RequestPreset } from './types';
import { ENGINE_VERSION } from './version';

/** The API's own bounds (api/internal/sims/crash.go). */
export const CRASH_STACK_LINES = 40;
export const CRASH_LINE_BYTES = 400;

/** What ran: the request's spec and the preset it ranked under (none for Custom). */
export interface CrashContext {
  spec: string;
  preset?: RequestPreset;
}

/** The body of POST /v1/sims/crashes. */
export interface CrashReport {
  spec: string;
  preset: '' | RequestPreset;
  build: string;
  engine_version: string;
  stack: string[];
}

export type CrashSender = (report: CrashReport) => Promise<void>;
export type CrashReporter = (detail: string, context: CrashContext) => void;

const encoder = new TextEncoder();

/** A line cut to the API's byte bound on a character boundary. */
function capped(line: string): string {
  let out = line;
  while (encoder.encode(out).length > CRASH_LINE_BYTES) out = out.slice(0, -1);
  return out;
}

/** The report for an engine failure, or null when the failure is not a panic. */
export function crashReportFor(detail: string, context: CrashContext): CrashReport | null {
  if (!isEnginePanic(detail)) return null;
  return {
    spec: context.spec,
    preset: context.preset ?? '',
    build: activeBuild.build,
    engine_version: ENGINE_VERSION,
    stack: detail.split('\n').slice(0, CRASH_STACK_LINES).map(capped),
  };
}

/**
 * A reporter that sends each distinct crash once per page load and never throws: a report
 * that fails to send is lost, and the run it describes has already failed on its own terms.
 */
export function createCrashReporter(send: CrashSender): CrashReporter {
  const sent = new Set<string>();
  return (detail, context) => {
    const report = crashReportFor(detail, context);
    if (report === null) return;
    const key = JSON.stringify([report.spec, report.preset, report.stack]);
    if (sent.has(key)) return;
    sent.add(key);
    // Best effort by design: nothing on the page waits for or reads this request.
    send(report).catch(() => undefined);
  };
}

/** The page's reporter, posting to the API. */
export const reportEngineCrash: CrashReporter = createCrashReporter((report) => reportSimCrash(report));
