import { describe, it, expect } from 'vitest';
import {
  toMysqlDateTime,
  fromMysqlDateTime,
  compareMysqlDateTime,
  addDays,
  addMonths,
  startOfWeek,
  endOfWeek,
  periodBounds,
  shiftActiveDate,
  resolveCalendarState,
  isValidYmd,
} from '../src/utils/datetime';

describe('datetime wall-clock', () => {
  it('normaliza ISO local sin convertir a UTC', () => {
    expect(toMysqlDateTime('2026-07-21T09:30:00')).toBe('2026-07-21 09:30:00');
    expect(toMysqlDateTime('2026-07-21T09:30:00Z')).toBe('2026-07-21 09:30:00');
  });

  it('convierte MySQL a formato API con T', () => {
    expect(fromMysqlDateTime('2026-07-21 09:30:00')).toBe('2026-07-21T09:30:00');
  });

  it('compara fechas wall-clock', () => {
    expect(compareMysqlDateTime('2026-07-21 10:00:00', '2026-07-21 09:00:00')).toBeGreaterThan(0);
  });
});

describe('datetime periodos de calendario', () => {
  it('valida YMD', () => {
    expect(isValidYmd('2026-07-15')).toBe(true);
    expect(isValidYmd('2026-02-30')).toBe(false);
    expect(isValidYmd('nope')).toBe(false);
  });

  it('addDays cruza meses', () => {
    expect(addDays('2026-07-31', 1)).toBe('2026-08-01');
    expect(addDays('2026-07-15', -1)).toBe('2026-07-14');
  });

  it('addMonths hace clamp al último día del mes destino', () => {
    expect(addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(addMonths('2026-03-31', -1)).toBe('2026-02-28');
    expect(addMonths('2026-07-15', 1)).toBe('2026-08-15');
  });

  it('startOfWeek / endOfWeek son lunes–domingo', () => {
    // 2026-07-15 es miércoles → lunes 13, domingo 19
    expect(startOfWeek('2026-07-15')).toBe('2026-07-13');
    expect(endOfWeek('2026-07-15')).toBe('2026-07-19');
    expect(startOfWeek('2026-07-13')).toBe('2026-07-13');
  });

  it('periodBounds day/week/month', () => {
    expect(periodBounds('day', '2026-07-15')).toEqual({
      fromYmd: '2026-07-15',
      toYmd: '2026-07-15',
      days: ['2026-07-15'],
    });
    const week = periodBounds('week', '2026-07-15');
    expect(week.fromYmd).toBe('2026-07-13');
    expect(week.toYmd).toBe('2026-07-19');
    expect(week.days).toHaveLength(7);
    const month = periodBounds('month', '2026-07-15');
    expect(month.fromYmd).toBe('2026-07-01');
    expect(month.toYmd).toBe('2026-07-31');
    expect(month.days).toHaveLength(31);
  });

  it('shiftActiveDate según modo', () => {
    expect(shiftActiveDate('day', '2026-07-15', 1)).toBe('2026-07-16');
    expect(shiftActiveDate('week', '2026-07-15', -1)).toBe('2026-07-08');
    expect(shiftActiveDate('month', '2026-01-31', 1)).toBe('2026-02-28');
  });

  it('resolveCalendarState prefiere date y compat year/month', () => {
    expect(resolveCalendarState({ view: 'week', date: '2026-07-15' }, '2026-07-23')).toEqual({
      view: 'week',
      date: '2026-07-15',
    });
    expect(resolveCalendarState({ year: 2026, month: 3 }, '2026-07-23')).toEqual({
      view: 'month',
      date: '2026-03-01',
    });
    expect(resolveCalendarState({ year: 2026, month: 7 }, '2026-07-23')).toEqual({
      view: 'month',
      date: '2026-07-23',
    });
    expect(resolveCalendarState({}, '2026-07-23')).toEqual({
      view: 'month',
      date: '2026-07-23',
    });
  });
});
