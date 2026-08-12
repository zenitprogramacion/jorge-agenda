import type { ResultSetHeader, RowDataPacket } from 'mysql2';
import { pool } from '../config/db';
import { normalizePaletteColor } from '../config/category-palette';
import type { Category, CategoryInput } from './types';
import { fromMysqlDateTime, nowMysqlDateTime } from '../utils/datetime';

interface CategoryRow extends RowDataPacket {
  id: number;
  name: string;
  slug: string;
  color: string;
  created_at: string;
  updated_at: string;
}

function mapCategory(row: CategoryRow): Category {
  return {
    id: row.id,
    name: row.name,
    slug: row.slug,
    color: row.color,
    createdAt: fromMysqlDateTime(row.created_at),
    updatedAt: fromMysqlDateTime(row.updated_at),
  };
}

export function slugifyName(name: string): string {
  const base = name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  return base || 'category';
}

async function uniqueSlug(base: string, excludeId?: number): Promise<string> {
  let candidate = base;
  let n = 2;
  for (;;) {
    const [rows] = await pool.query<CategoryRow[]>(
      excludeId
        ? 'SELECT id FROM categories WHERE slug = ? AND id <> ? LIMIT 1'
        : 'SELECT id FROM categories WHERE slug = ? LIMIT 1',
      excludeId ? [candidate, excludeId] : [candidate],
    );
    if (rows.length === 0) return candidate;
    candidate = `${base}-${n}`;
    n += 1;
  }
}

export async function listCategories(): Promise<Category[]> {
  const [rows] = await pool.query<CategoryRow[]>(
    'SELECT * FROM categories ORDER BY id ASC',
  );
  return rows.map(mapCategory);
}

export async function findCategoryById(id: number): Promise<Category | null> {
  const [rows] = await pool.query<CategoryRow[]>(
    'SELECT * FROM categories WHERE id = ? LIMIT 1',
    [id],
  );
  return rows[0] ? mapCategory(rows[0]) : null;
}

export async function findCategoryByName(
  name: string,
  excludeId?: number,
): Promise<Category | null> {
  const [rows] = await pool.query<CategoryRow[]>(
    excludeId
      ? 'SELECT * FROM categories WHERE name = ? AND id <> ? LIMIT 1'
      : 'SELECT * FROM categories WHERE name = ? LIMIT 1',
    excludeId ? [name, excludeId] : [name],
  );
  return rows[0] ? mapCategory(rows[0]) : null;
}

export async function createCategory(input: CategoryInput): Promise<Category> {
  const color = normalizePaletteColor(input.color);
  const slug = await uniqueSlug(slugifyName(input.name));
  const [result] = await pool.query<ResultSetHeader>(
    'INSERT INTO categories (name, slug, color) VALUES (?, ?, ?)',
    [input.name, slug, color],
  );
  const created = await findCategoryById(result.insertId);
  if (!created) throw new Error('No se pudo leer la categoría creada');
  return created;
}

export async function updateCategory(
  id: number,
  input: CategoryInput,
): Promise<Category | null> {
  const existing = await findCategoryById(id);
  if (!existing) return null;

  const color = normalizePaletteColor(input.color);
  const slug =
    existing.name === input.name
      ? existing.slug
      : await uniqueSlug(slugifyName(input.name), id);

  await pool.query(
    'UPDATE categories SET name = ?, slug = ?, color = ? WHERE id = ?',
    [input.name, slug, color, id],
  );
  return findCategoryById(id);
}

export async function countFutureEventsForCategory(
  categoryId: number,
): Promise<number> {
  const now = nowMysqlDateTime();
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT COUNT(*) AS cnt FROM events
     WHERE category_id = ? AND end_at >= ?`,
    [categoryId, now],
  );
  return Number(rows[0]?.cnt ?? 0);
}

export async function deleteCategory(id: number): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    'DELETE FROM categories WHERE id = ?',
    [id],
  );
  return result.affectedRows > 0;
}
