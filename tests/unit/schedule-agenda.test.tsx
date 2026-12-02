import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ScheduleAgenda } from '../../src/components/molecules/schedule-agenda.tsx';

describe('ScheduleAgenda Molecule', () => {
  it('renders grouped agenda events and localized empty state', () => {
    const html = renderToStaticMarkup(
      <ScheduleAgenda
        lang="en"
        events={[
          {
            id: 'e1',
            title: 'Sprint Review',
            start: '2026-12-01T10:00',
            end: '2026-12-01T11:00',
            tone: 'primary',
          },
        ]}
      />
    );
    expect(html).toContain('data-testid="schedule-agenda"');
    expect(html).toContain('Sprint Review');

    const emptyFr = renderToStaticMarkup(
      <ScheduleAgenda lang="fr" locale="fr" events={[]} />
    );
    expect(emptyFr).toContain('Aucun événement planifié');

    const emptyEn = renderToStaticMarkup(
      <ScheduleAgenda lang="en" events={[]} />
    );
    expect(emptyEn).toContain('No scheduled events');
  });
});
