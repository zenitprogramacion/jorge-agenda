import type { Request, Response, NextFunction } from 'express';
import { listCategories } from '../models/category.model';
import { findEventsInRange } from '../models/event.model';
import {
  daysInMonth,
  endOfDay,
  startOfDay,
  todayYmd,
  weekdayMondayFirst,
  ymdFromParts,
} from '../utils/datetime';

const CATEGORY_LABELS: Record<string, string> = {
  work: 'Trabajo',
  social: 'Social',
  personal: 'Personal',
  urgent: 'Urgente',
};

function resolveMonth(req: Request): { year: number; month: number } {
  const now = new Date();
  const year = Number(req.query.year) || now.getFullYear();
  const month = Number(req.query.month) || now.getMonth() + 1;
  return { year, month };
}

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

export async function showCalendar(req: Request, res: Response, next: NextFunction) {
  try {
    const { year, month } = resolveMonth(req);
    const from = startOfDay(ymdFromParts(year, month, 1));
    const to = endOfDay(ymdFromParts(year, month, daysInMonth(year, month)));
    const events = await findEventsInRange(from, to);
    const categories = await listCategories();
    const cells = buildMonthGrid(year, month);

    const eventsByDate = new Map<string, typeof events>();
    for (const event of events) {
      const key = event.startAt.slice(0, 10);
      const list = eventsByDate.get(key) ?? [];
      list.push(event);
      eventsByDate.set(key, list);
    }

    const prevMonth = month === 1 ? 12 : month - 1;
    const prevYear = month === 1 ? year - 1 : year;
    const nextMonth = month === 12 ? 1 : month + 1;
    const nextYear = month === 12 ? year + 1 : year;

    const monthNames = [
      'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
      'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
    ];

    res.render('calendar/month', {
      title: 'Calendario',
      brand: 'Schedder',
      activeNav: 'calendar',
      year,
      month,
      monthLabel: `${monthNames[month - 1]} ${year}`,
      cells,
      eventsByDate,
      categories,
      categoryLabels: CATEGORY_LABELS,
      today: todayYmd(),
      prev: { year: prevYear, month: prevMonth },
      next: { year: nextYear, month: nextMonth },
    });
  } catch (err) {
    next(err);
  }
}
