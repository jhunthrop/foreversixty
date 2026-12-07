// web/src/components/guild/applications/ApplicationThread.test.ts
// The application thread rendered with svelte/server: messages shown as text (never markup), the
// viewer's own marked, and a closed thread with no box.
import { JSDOM } from 'jsdom';
import { render } from 'svelte/server';
import { describe, expect, it } from 'vitest';
import type { ApplicationThread as Thread } from '../../../lib/guild/recruit-api';
import ApplicationThread from './ApplicationThread.svelte';

const NOW = new Date('2026-12-06T12:00:00Z');

function thread(over: Partial<Thread> = {}): Thread {
  return {
    messages: [
      {
        id: 1,
        application_id: 9,
        author_role: 'applicant',
        author_name: 'Frickin',
        own: false,
        body: '<b>hi</b> @everyone',
        created_at: '2026-12-06T10:00:00Z',
      },
      {
        id: 2,
        application_id: 9,
        author_role: 'officer',
        author_name: 'Uzi',
        own: true,
        body: 'Welcome, come Thursday.',
        created_at: '2026-12-06T11:00:00Z',
      },
    ],
    closed: false,
    closes_at: null,
    role: 'officer',
    ...over,
  };
}

function doc(t: Thread): Document {
  const { body } = render(ApplicationThread, {
    props: { guildId: 7, applicationId: 9, thread: t, now: NOW },
  });
  return new JSDOM(body).window.document;
}

describe('ApplicationThread', () => {
  it('renders each message as escaped text, the own one as You', () => {
    const d = doc(thread());
    const items = d.querySelectorAll('[data-testid="application-thread-message"]');
    expect(items).toHaveLength(2);
    expect(items[0]?.querySelector('b.text-strong')?.textContent).toBe('Frickin');
    expect(items[0]?.querySelector('p')?.textContent).toBe('<b>hi</b> @everyone');
    expect(items[0]?.querySelector('p b')).toBeNull();
    expect(items[1]?.textContent).toContain('You');
    expect(d.querySelector('[data-testid="application-thread-box"]')).not.toBeNull();
  });

  it('closes the box on a closed thread', () => {
    const d = doc(thread({ closed: true }));
    expect(d.querySelector('[data-testid="application-thread-closed"]')).not.toBeNull();
    expect(d.querySelector('[data-testid="application-thread-box"]')).toBeNull();
    expect(d.querySelector('form')).toBeNull();
  });

  it('says so when there are no messages yet', () => {
    const d = doc(thread({ messages: [], role: 'applicant' }));
    expect(d.querySelector('[data-testid="application-thread-empty"]')?.textContent).toContain(
      'Officers can reply',
    );
  });
});
