// web/src/lib/content-pages/copy.ts
// The strings the content pages (legal, About, the changelog and the 404) add around their
// markdown (pages spec 2026-11-08 section 6.2): the contents label, the phone contents count,
// the legal tabs' accessible name, the Sources heading and the signed-in answer's label.
export const contentPagesCopy = {
  /** The contents bar's label. */
  tocBarLabel: 'Jump to',
  sections: (n: number): string => (n === 1 ? '1 section' : `${n} sections`),
  legalTabsLabel: 'Legal pages',
  sources: 'Sources',
  /** The signed-in answer's label. */
  answerLabel: 'Your character',
} as const;
