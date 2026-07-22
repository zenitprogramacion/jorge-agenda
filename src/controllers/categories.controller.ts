import type { Request, Response, NextFunction } from 'express';
import { listCategories } from '../models/category.model';

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await listCategories();
    res.json(categories);
  } catch (err) {
    next(err);
  }
}
