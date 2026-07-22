import type { Request, Response, NextFunction } from 'express';
import { listCategories } from '../models/category.model';
import { CATEGORY_COLOR_PALETTE } from '../config/category-palette';

const CATEGORY_LABELS: Record<string, string> = {
  work: 'Trabajo',
  social: 'Social',
  personal: 'Personal',
  urgent: 'Urgente',
};

export async function showCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await listCategories();
    res.render('categories/index', {
      title: 'Categorías',
      brand: 'Schedder',
      activeNav: 'categories',
      categories,
      categoryLabels: CATEGORY_LABELS,
      palette: [...CATEGORY_COLOR_PALETTE],
    });
  } catch (err) {
    next(err);
  }
}
