import { M3eButton } from '@m3e/react/button';
import { M3eIcon } from '@m3e/react/icon';
import React, { type ReactElement } from 'react';
import { Box } from 'styled-system/jsx';
import { DEFAULT_LOCALE } from '../../i18n/locales';
import { resolveA11yString, type A11yStringKey } from '../../i18n/strings';
import { calendarMath } from '../../theme/calendar-math';
import {
  scheduleMath,
  type ScheduleCalendarProps,
  type ScheduleEvent,
} from '../../theme/schedule-math';
import { LazyPanel } from '../molecules/lazy-panel';
import { ScheduleAgenda } from '../molecules/schedule-agenda';
import { ScheduleViews } from '../molecules/schedule-views';

type Cfg = ReturnType<typeof scheduleMath.resolveConfig>;
type NavCtx = {
  readonly date: Cfg['initDate'];
  readonly view: Cfg['initView'];
  readonly lang: Cfg['lang'];
  readonly events: readonly ScheduleEvent[];
  readonly setDate: (d: Cfg['initDate']) => void;
  readonly setView: (v: Cfg['initView']) => void;
  readonly onChange: (ev: ScheduleEvent) => void;
};

const label = (p: ScheduleCalendarProps, k: A11yStringKey): string =>
  resolveA11yString(p.locale ?? DEFAULT_LOCALE, k);
const rootCls = (c?: string) => (c ? `schedule_cal ${c}` : 'schedule_cal');

const navBtn = (p: ScheduleCalendarProps, ctx: NavCtx, dir: 1 | -1) => (
  <M3eButton
    variant="text"
    className="schedule_icon_btn"
    aria-label={label(p, calendarMath.getNavMeta(dir).key)}
    data-testid={dir === -1 ? 'schedule-prev' : 'schedule-next'}
    onClick={() =>
      ctx.setDate(scheduleMath.stepScheduleDate(ctx.date, ctx.view, dir))
    }
  >
    <M3eIcon name={calendarMath.getNavMeta(dir).icon} aria-hidden="true" />
  </M3eButton>
);

const renderNav = (
  p: ScheduleCalendarProps,
  ctx: NavCtx,
  init: Cfg['initDate']
) => (
  <Box className="schedule_nav">
    {navBtn(p, ctx, -1)}
    <M3eButton
      variant="tonal"
      className="schedule_today_btn"
      data-testid="schedule-today"
      onClick={() => ctx.setDate(init)}
    >
      {label(p, 'scheduleToday')}
    </M3eButton>
    {navBtn(p, ctx, 1)}
    <Box className="schedule_heading" data-testid="schedule-heading">
      {scheduleMath.formatHeading(ctx.date, ctx.view, ctx.lang)}
    </Box>
  </Box>
);

const renderViews = (ctx: NavCtx) => (
  <Box className="schedule_views">
    {scheduleMath.VIEW_ORDER.map((v) => (
      <M3eButton
        key={v}
        variant={ctx.view === v ? 'filled' : 'text'}
        className="schedule_view_btn"
        aria-pressed={ctx.view === v}
        data-testid={`schedule-view-${v}`}
        onClick={() => ctx.setView(v)}
      >
        {scheduleMath.viewLabel(v, ctx.lang)}
      </M3eButton>
    ))}
  </Box>
);

const renderViewBody = (p: ScheduleCalendarProps, ctx: NavCtx, cfg: Cfg) =>
  ctx.view === 'agenda' ? (
    <ScheduleAgenda
      events={ctx.events}
      lang={ctx.lang}
      locale={p.locale}
      onEventClick={p.onEventClick}
    />
  ) : (
    <ScheduleViews
      date={ctx.date}
      view={ctx.view}
      lang={cfg.lang}
      hours={cfg.hours}
      events={ctx.events}
      readonly={p.readonly}
      onEventClick={p.onEventClick}
      onEventChange={ctx.onChange}
      onSlotClick={p.onSlotClick}
    />
  );

const renderShell = (p: ScheduleCalendarProps, ctx: NavCtx, cfg: Cfg) => (
  <Box
    id={p.id}
    className={rootCls(p.className)}
    role="region"
    aria-label={p.ariaLabel ?? label(p, 'scheduleLabel')}
    data-view={ctx.view}
    data-testid={p.dataTestId ?? 'schedule-calendar'}
  >
    <Box className="schedule_toolbar">
      {renderNav(p, ctx, cfg.initDate)}
      {renderViews(ctx)}
    </Box>
    <LazyPanel
      variant="schedule"
      loading={p.loading}
      hasMore={p.hasMore}
      onLoadMore={p.onLoadMore}
      locale={p.locale}
      skeletonTestId="schedule-skeleton"
      loadMoreTestId="schedule-load-more"
    >
      {renderViewBody(p, ctx, cfg)}
    </LazyPanel>
  </Box>
);

export function ScheduleCalendar(props: ScheduleCalendarProps): ReactElement {
  const cfg = scheduleMath.resolveConfig(props);
  const [date, setDate] = React.useState(cfg.initDate);
  const [view, setView] = React.useState(cfg.initView);
  const [events, setEvents] = React.useState(cfg.events);
  const onChange = (next: ScheduleEvent) => {
    setEvents(events.map((ev) => (ev.id === next.id ? next : ev)));
    props.onEventChange?.(next);
  };
  return renderShell(
    props,
    { date, view, lang: cfg.lang, events, setDate, setView, onChange },
    cfg
  );
}
