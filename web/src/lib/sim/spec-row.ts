// web/src/lib/sim/spec-row.ts
// A spec's generated row and the two words read straight off it, apart from spec-label.ts (which
// re-exports them), whose class names read classes.json: the BiS page's island names specs and
// asks whether one is simulated, and ships neither the class table nor the rest.
import { SPEC_BY_KEY, type Spec } from './specs';

export function specRow(spec: string): Spec | null {
  return SPEC_BY_KEY[spec] ?? null;
}

/**
 * "Fury Warrior". The spec's own name, then its class's, which is how every player and
 * every guide says it. An unknown slug is returned unchanged rather than guessed at: a spec
 * the site has not heard of yet must still be printable.
 */
export function specLabel(spec: string): string {
  return specRow(spec)?.full_name ?? spec;
}

/**
 * Task 3 (healer review, honest round 1): the one predicate every honest-UI decision reads
 * -- RotationCard's rotation claim, RunControl's and BulkRunBar's run gate, and
 * humaniseEngineError's defensive translation all ask this, never `role === 'dps'` again
 * for themselves. Agrees with `dpsSpecs()`/`nonDpsSpecs()` by construction (the same
 * `specRow(spec)?.role === 'dps'` test, just per-spec rather than filtering the whole
 * list), so the three can never drift into disagreeing about which specs the site
 * simulates.
 *
 * Fails closed: `specRow` returns null for a spec string the canonical list does not
 * carry, and `null?.role === 'dps'` is `false` -- an unknown spec is never simulated,
 * never "true until proven otherwise".
 */
export function isSimulatedSpec(spec: string): boolean {
  return specRow(spec)?.role === 'dps';
}
