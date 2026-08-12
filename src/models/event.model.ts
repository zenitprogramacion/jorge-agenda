import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db';
import { UNCATEGORIZED_COLOR } from '../config/category-palette';
import type { EventInput, EventItem, EventWithCategory } from './types';
import { fromMysqlDateTime, toMysqlDateTime } from '../utils/datetime';

interface EventRow extends RowDataPacket {
  id: number;
  title: string;
  description: string | null;
  start_at: string;
  end_at: string;
  all_day: number;
  location: string | null;
  category_id: number | null;
  created_at: string;
  updated_at: string;
  category_slug?: string | null;
  category_color?: string | null;
  category_name?: string | null;
}

function mapEvent(row: EventRow): EventItem {
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    startAt: fromMysqlDateTime(row.start_at),
    endAt: fromMysqlDateTime(row.end_at),
    allDay: Boolean(row.all_day),
    location: row.location,
    categoryId: row.category_id,
    createdAt: fromMysqlDateTime(row.created_at),
    updatedAt: fromMysqlDateTime(row.updated_at),
  };
}

function mapEventWithCategory(row: EventRow): EventWithCategory {
  const hasCategory = row.category_id != null && Boolean(row.category_slug);
  return {
    ...mapEvent(row),
    categorySlug: hasCategory ? (row.category_slug as string) : null,
    categoryColor: hasCategory
      ? (row.category_color ?? UNCATEGORIZED_COLOR)
      : UNCATEGORIZED_COLOR,
    categoryName: hasCategory ? (row.category_name ?? '') : '',
  };
}

export async function findEventsInRange(
  from: string,
  to: string,
  categoryId?: number,
): Promise<EventWithCategory[]> {
  const fromSql = toMysqlDateTime(from);
  const toSql = toMysqlDateTime(to);
  const params: Array<string | number> = [toSql, fromSql];
  let sql = `
    SELECT e.*, c.slug AS category_slug, c.color AS category_color, c.name AS category_name
    FROM events e
    LEFT JOIN categories c ON c.id = e.category_id
    WHERE e.start_at <= ? AND e.end_at >= ?
  `;
  if (categoryId !== undefined) {
    sql += ' AND e.category_id = ?';
    params.push(categoryId);
  }
  sql += ' ORDER BY e.start_at ASC';

  const [rows] = await pool.query<EventRow[]>(sql, params);
  return rows.map(mapEventWithCategory);
}

/** Escape LIKE wildcards so user input is matched literally. */
export function escapeLikePattern(raw: string): string {
  return raw.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

export const EVENT_TITLE_SEARCH_LIMIT = 25;

export async function findEventsByTitle(
  q: string,
  limit: number = EVENT_TITLE_SEARCH_LIMIT,
): Promise<EventWithCategory[]> {
  const pattern = `%${escapeLikePattern(q)}%`;
  const [rows] = await pool.query<EventRow[]>(
    `SELECT e.*, c.slug AS category_slug, c.color AS category_color, c.name AS category_name
     FROM events e
     INNER JOIN categories c ON c.id = e.category_id
     WHERE LOWER(e.title) LIKE LOWER(?)
     ORDER BY e.start_at ASC
     LIMIT ?`,
    [pattern, limit],
  );
  return rows.map(mapEventWithCategory);
}

export async function findEventById(id: number): Promise<EventItem | null> {
  const [rows] = await pool.query<EventRow[]>(
    'SELECT * FROM events WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ? mapEvent(rows[0]) : null;
}

export async function findEventWithCategoryById(
  id: number,
): Promise<EventWithCategory | null> {
  const [rows] = await pool.query<EventRow[]>(
    `SELECT e.*, c.slug AS category_slug, c.color AS category_color, c.name AS category_name
     FROM events e
     LEFT JOIN categories c ON c.id = e.category_id
     WHERE e.id = ? LIMIT 1`,
    [id],
  );
  return rows[0] ? mapEventWithCategory(rows[0]) : null;
}

export async function createEvent(input: EventInput): Promise<EventItem> {
  const startAt = toMysqlDateTime(input.startAt);
  const endAt = toMysqlDateTime(input.endAt);
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO events (title, description, start_at, end_at, all_day, location, category_id)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [
      input.title,
      input.description ?? null,
      startAt,
      endAt,
      input.allDay ? 1 : 0,
      input.location ?? null,
      input.categoryId ?? null,
    ],
  );
  const created = await findEventById(result.insertId);
  if (!created) throw new Error('No se pudo leer el evento creado');
  return created;
}

export async function updateEvent(
  id: number,
  input: EventInput,
): Promise<EventItem | null> {
  const existing = await findEventById(id);
  if (!existing) return null;

  const startAt = toMysqlDateTime(input.startAt);
  const endAt = toMysqlDateTime(input.endAt);
  await pool.query(
    `UPDATE events
     SET title = ?, description = ?, start_at = ?, end_at = ?, all_day = ?, location = ?, category_id = ?
     WHERE id = ?`,
    [
      input.title,
      input.description ?? null,
      startAt,
      endAt,
      input.allDay ? 1 : 0,
      input.location ?? null,
      input.categoryId ?? null,
      id,
    ],
  );
  return findEventById(id);
}

export async function deleteEvent(id: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM events WHERE id = ?',
    [id],
  );
  return result.affectedRows > 0;
}
