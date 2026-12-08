// web/src/lib/styles/copy.ts
// The playstyle copy, verbatim from design/specs/2026-12-07-survival-playstyles.md section 7.
// Style labels ("Melee", "Weave") come from specs.json; these lines wrap them.

export const playstyleCopy = {
  groupLabel: 'Playstyle',
  /** The disabled segment's title. */
  noList: (label: string): string => `No ${label.toLowerCase()} list yet.`,
  /** The one quiet line at the foot of a panel that shows the style's numbers. */
  marker: (label: string): string => `${label} is simmed, not yet checked against logs.`,
  /** The unit line under a compared or ranked figure of an unchecked style. */
  simmed: 'simmed',
  weavingTitle: 'Weaving',
  compareInSim: 'Compare melee and weave in the sim',
  /** The sim strip's fact once the style's build or set was changed. */
  edited: (label: string): string => `${label}, edited`,
  /** A style with no band at this level: the panel shows the default's (section 7, Empty). */
  emptyNote: (label: string, fallback: string): string =>
    `No ${label.toLowerCase()} list yet. Showing ${fallback.toLowerCase()}.`,
} as const;
