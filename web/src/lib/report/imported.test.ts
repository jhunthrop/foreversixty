import { describe, expect, it } from 'vitest';
import { IMPORTED_FROM_WCL, importedLabel, reportImport } from './imported';

const URL = 'https://forever.warcraftlogs.com/reports/aBcDeFgH12345678';

describe('report source', () => {
  it('marks a report imported from Warcraft Logs and links its page', () => {
    expect(reportImport({ kind: 'wcl', code: 'aBcDeFgH12345678', url: URL })).toEqual({
      label: IMPORTED_FROM_WCL,
      href: URL,
    });
  });
  it('leaves an uploaded report unmarked', () => {
    expect(reportImport(null)).toBeNull();
    expect(reportImport(undefined)).toBeNull();
    expect(importedLabel(undefined)).toBe('');
  });
  it('drops a link that is not https', () => {
    expect(reportImport({ kind: 'wcl', code: 'x', url: 'javascript:alert(1)' })?.href).toBe('');
  });
});
