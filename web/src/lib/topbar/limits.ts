// web/src/lib/topbar/limits.ts
// The top bar's request limits, free of the API client so the e2e specs can read them in Node.

/** How long a bar read or write may take before it fails, so a hung request ends in the panel's
 *  error state (Try again), never an endless skeleton. */
export const TOPBAR_REQUEST_TIMEOUT_MS = 10_000;
