// web/src/lib/text/plain-text.ts
// Markdown inline marks off a sentence, for the surfaces that draw text without a Markdown
// renderer (the apps' changelog blocks).

/** Markdown inline marks off a sentence, as plain text. */
export function plainText(markdown: string): string {
  return markdown
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*_`]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}
