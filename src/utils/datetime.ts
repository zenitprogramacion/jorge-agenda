/**
 * Helpers for wall-clock datetimes in APP_TIMEZONE (no UTC conversion on persist).
 * Stored/exchanged as YYYY-MM-DDTHH:mm:ss or YYYY-MM-DD HH:mm:ss.
 */

const LOCAL_RE =
  /^(\d{4})-(\d{2})-(\d{2})(?:[T ](\d{2}):(\d{2})(?::(\d{2}))?)?/;

/** Normalize incoming ISO / local string to MySQL DATETIME wall-clock. */
export function toMysqlDateTime(input: string): string {
  const trimmed = input.trim();
  // Strip trailing Z or offset — keep the numeric wall-clock portion
  const withoutTz = trimmed.replace(/([Zz]|[+-]\d{2}:?\d{2})$/, '');
  const m = withoutTz.match(LOCAL_RE);
  if (!m) {
    throw new Error(`Fecha inválida: ${input}`);
  }
  const [, y, mo, d, hh = '00', mm = '00', ss = '00'] = m;
  return `${y}-${mo}-${d} ${hh}:${mm}:${ss}`;
}

/** MySQL DATETIME → API/ISO-like without Z */
export function fromMysqlDateTime(value: string): string {
  return value.replace(' ', 'T');
}

export function compareMysqlDateTime(a: string, b: string): number {
  return toMysqlDateTime(a).localeCompare(toMysqlDateTime(b));
}

export function startOfDay(dateYmd: string): string {
  return `${dateYmd} 00:00:00`;
}

export function endOfDay(dateYmd: string): string {
  return `${dateYmd} 23:59:59`;
}

export function ymdFromParts(year: number, month: number, day: number): string {
  return `${year}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
}

export function parseYmd(ymd: string): { year: number; month: number; day: number } {
  const [y, m, d] = ymd.split('-').map(Number);
  return { year: y, month: m, day: d };
}

/** Calendar helpers using wall-clock (no TZ math beyond local Date for "today"). */
export function todayYmd(): string {
  const now = new Date();
  return ymdFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

/** Current wall-clock as MySQL DATETIME (process local / APP_TIMEZONE). */
export function nowMysqlDateTime(): string {
  const now = new Date();
  const ymd = ymdFromParts(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const hh = String(now.getHours()).padStart(2, '0');
  const mm = String(now.getMinutes()).padStart(2, '0');
  const ss = String(now.getSeconds()).padStart(2, '0');
  return `${ymd} ${hh}:${mm}:${ss}`;
}

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

/** Monday=0 … Sunday=6 for grid starting Monday */
export function weekdayMondayFirst(year: number, month: number, day: number): number {
  const js = new Date(year, month - 1, day).getDay(); // 0=Sun
  return (js + 6) % 7;
}

export type CalendarView = 'month' | 'week' | 'day';

const YMD_RE = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidYmd(ymd: string): boolean {
  if (!YMD_RE.test(ymd)) return false;
  const { year, month, day } = parseYmd(ymd);
  if (month < 1 || month > 12 || day < 1) return false;
  return day <= daysInMonth(year, month);
}

/** Add whole days using wall-clock local Date (no UTC shift of the YMD intent). */
export function addDays(ymd: string, delta: number): string {
  const { year, month, day } = parseYmd(ymd);
  const d = new Date(year, month - 1, day + delta);
  return ymdFromParts(d.getFullYear(), d.getMonth() + 1, d.getDate());
}

/** Add months; clamp day to last day of target month (e.g. Jan 31 → Feb 28). */
export function addMonths(ymd: string, delta: number): string {
  const { year, month, day } = parseYmd(ymd);
  const target = new Date(year, month - 1 + delta, 1);
  const ty = target.getFullYear();
  const tm = target.getMonth() + 1;
  const maxDay = daysInMonth(ty, tm);
  return ymdFromParts(ty, tm, Math.min(day, maxDay));
}

/** Monday of the week that contains `ymd` (week = Mon–Sun). */
export function startOfWeek(ymd: string): string {
  const { year, month, day } = parseYmd(ymd);
  const offset = weekdayMondayFirst(year, month, day);
  return addDays(ymd, -offset);
}

export function endOfWeek(ymd: string): string {
  return addDays(startOfWeek(ymd), 6);
}

export function parseCalendarView(raw: unknown): CalendarView | null {
  if (raw === 'month' || raw === 'week' || raw === 'day') return raw;
  return null;
}

/**
 * Resolve calendar view + active date from query.
 * Default view is week when `view` is absent.
 * Legacy bookmarks with year/month and no `view` keep month mode.
 * Prefer `date` when valid; else derive from year/month (today if current month, else 1st).
 */
export function resolveCalendarState(
  query: { view?: unknown; date?: unknown; year?: unknown; month?: unknown },
  today: string = todayYmd(),
): { view: CalendarView; date: string } {
  const parsedView = parseCalendarView(query.view);
  const year = Number(query.year);
  const month = Number(query.month);
  const hasLegacyMonthQuery =
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    year >= 1 &&
    month >= 1 &&
    month <= 12;
  const view: CalendarView =
    parsedView ?? (hasLegacyMonthQuery ? 'month' : 'week');

  const dateRaw = typeof query.date === 'string' ? query.date : '';
  if (isValidYmd(dateRaw)) {
    return { view, date: dateRaw };
  }

  if (hasLegacyMonthQuery) {
    const { year: ty, month: tm } = parseYmd(today);
    if (year === ty && month === tm) {
      return { view, date: today };
    }
    return { view, date: ymdFromParts(year, month, 1) };
  }

  return { view, date: today };
}

export function periodBounds(
  view: CalendarView,
  date: string,
): { fromYmd: string; toYmd: string; days: string[] } {
  if (view === 'day') {
    return { fromYmd: date, toYmd: date, days: [date] };
  }
  if (view === 'week') {
    const fromYmd = startOfWeek(date);
    const days: string[] = [];
    for (let i = 0; i < 7; i++) days.push(addDays(fromYmd, i));
    return { fromYmd, toYmd: days[6], days };
  }
  const { year, month } = parseYmd(date);
  const total = daysInMonth(year, month);
  const days: string[] = [];
  for (let d = 1; d <= total; d++) days.push(ymdFromParts(year, month, d));
  return {
    fromYmd: ymdFromParts(year, month, 1),
    toYmd: ymdFromParts(year, month, total),
    days,
  };
}

export function shiftActiveDate(view: CalendarView, date: string, direction: -1 | 1): string {
  if (view === 'day') return addDays(date, direction);
  if (view === 'week') return addDays(date, direction * 7);
  return addMonths(date, direction);
}

export function calendarHref(view: CalendarView, date: string): string {
  return `/?view=${view}&date=${date}`;
}
