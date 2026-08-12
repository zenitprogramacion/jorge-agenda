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
