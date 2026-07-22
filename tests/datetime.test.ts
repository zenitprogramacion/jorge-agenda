import { describe, it, expect } from 'vitest';
import {
  toMysqlDateTime,
  fromMysqlDateTime,
  compareMysqlDateTime,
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
