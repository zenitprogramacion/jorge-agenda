import type { RowDataPacket } from 'mysql2';
import { pool } from '../config/db';
import type { Category, CategorySlug } from './types';
import { fromMysqlDateTime } from '../utils/datetime';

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
    slug: row.slug as CategorySlug,
    color: row.color,
    createdAt: fromMysqlDateTime(row.created_at),
    updatedAt: fromMysqlDateTime(row.updated_at),
  };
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
