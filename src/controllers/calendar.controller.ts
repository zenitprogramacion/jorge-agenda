import type { Request, Response, NextFunction } from 'express';
import { listCategories } from '../models/category.model';
import { findEventsInRange } from '../models/event.model';
import {
  calendarHref,
  daysInMonth,
  endOfDay,
  periodBounds,
  resolveCalendarState,
  shiftActiveDate,
  startOfDay,
  todayYmd,
  weekdayMondayFirst,
  ymdFromParts,
  parseYmd,
  type CalendarView,
} from '../utils/datetime';

const CATEGORY_LABELS: Record<string, string> = {
  work: 'Trabajo',
  social: 'Social',
  personal: 'Personal',
  urgent: 'Urgente',
};

const MONTH_NAMES = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const WEEKDAY_NAMES = ['Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado', 'Domingo'];

function buildMonthGrid(year: number, month: number) {
  const totalDays = daysInMonth(year, month);
  const offset = weekdayMondayFirst(year, month, 1);
  const cells: Array<{ date: string | null; day: number | null }> = [];

  for (let i = 0; i < offset; i++) {
    cells.push({ date: null, day: null });
  }
  for (let d = 1; d <= totalDays; d++) {
    cells.push({ date: ymdFromParts(year, month, d), day: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, day: null });
  }
  return cells;
}

function periodLabel(view: CalendarView, date: string): string {
  const { year, month, day } = parseYmd(date);
  if (view === 'day') {
    const wd = WEEKDAY_NAMES[weekdayMondayFirst(year, month, day)];
    return `${wd} ${day} de ${MONTH_NAMES[month - 1]} ${year}`;
  }
  if (view === 'week') {
    const { fromYmd, toYmd } = periodBounds('week', date);
    const from = parseYmd(fromYmd);
    const to = parseYmd(toYmd);
    if (from.month === to.month) {
      return `${from.day}–${to.day} de ${MONTH_NAMES[from.month - 1]} ${from.year}`;
    }
    return `${from.day} ${MONTH_NAMES[from.month - 1]} – ${to.day} ${MONTH_NAMES[to.month - 1]} ${to.year}`;
  }
  return `${MONTH_NAMES[month - 1]} ${year}`;
}

export async function showCalendar(req: Request, res: Response, next: NextFunction) {
  try {
    const today = todayYmd();
    const { view, date } = resolveCalendarState(req.query, today);
    const bounds = periodBounds(view, date);
    const from = startOfDay(bounds.fromYmd);
    const to = endOfDay(bounds.toYmd);
    const events = await findEventsInRange(from, to);
    const categories = await listCategories();

    const eventsByDate = new Map<string, typeof events>();
    for (const event of events) {
      const key = event.startAt.slice(0, 10);
      const list = eventsByDate.get(key) ?? [];
      list.push(event);
      eventsByDate.set(key, list);
    }

    const prevDate = shiftActiveDate(view, date, -1);
    const nextDate = shiftActiveDate(view, date, 1);
    const { year, month } = parseYmd(date);

    const template =
      view === 'week' ? 'calendar/week' : view === 'day' ? 'calendar/day' : 'calendar/month';

    res.render(template, {
      title: 'Calendario',
      brand: 'Schedder',
      activeNav: 'calendar',
      view,
      date,
      periodLabel: periodLabel(view, date),
      year,
      month,
      monthLabel: periodLabel('month', date),
      cells: view === 'month' ? buildMonthGrid(year, month) : [],
      weekDays: view === 'week' ? bounds.days : [],
      dayEvents: view === 'day' ? (eventsByDate.get(date) ?? []) : [],
      eventsByDate,
      categories,
      categoryLabels: CATEGORY_LABELS,
      today,
      weekdayNames: WEEKDAY_NAMES,
      hrefs: {
        day: calendarHref('day', date),
        week: calendarHref('week', date),
        month: calendarHref('month', date),
        prev: calendarHref(view, prevDate),
        next: calendarHref(view, nextDate),
        today: calendarHref(view, today),
      },
      // back-compat for older links/tests if any still pass year/month
      prev: { year: parseYmd(prevDate).year, month: parseYmd(prevDate).month },
      next: { year: parseYmd(nextDate).year, month: parseYmd(nextDate).month },
    });
  } catch (err) {
    next(err);
  }
}
