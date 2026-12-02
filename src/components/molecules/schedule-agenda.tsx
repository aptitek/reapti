import type { ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString } from '../../i18n/strings';
import { scheduleMath, type ScheduleEvent } from '../../theme/schedule-math';
import { ScheduleCard } from '../atoms/schedule-card';

export type ScheduleAgendaProps = {
  readonly events: readonly ScheduleEvent[];
  readonly lang: 'en' | 'fr';
  readonly locale?: string;
  readonly onEventClick?: (event: ScheduleEvent) => void;
};

export function ScheduleAgenda(props: ScheduleAgendaProps): ReactElement {
  const groups = scheduleMath.groupAgenda(props.events, props.lang);
  if (groups.length === 0) {
    return (
      <Box className="schedule_empty">
        {resolveA11yString(props.locale ?? DEFAULT_LOCALE, 'scheduleEmpty')}
      </Box>
    );
  }
  return (
    <Box className="schedule_agenda" data-testid="schedule-agenda">
      {groups.map((g) => (
        <Box key={g.dateKey} className="schedule_agenda_day">
          <Box className="schedule_agenda_heading">{g.heading}</Box>
          {g.items.map((it) => (
            <ScheduleCard
              key={it.event.id}
              agenda={it}
              onEventClick={props.onEventClick}
            />
          ))}
        </Box>
      ))}
    </Box>
  );
}
