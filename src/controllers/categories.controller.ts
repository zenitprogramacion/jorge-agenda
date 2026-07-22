import type { Request, Response, NextFunction } from 'express';
import {
  countFutureEventsForCategory,
  createCategory,
  deleteCategory,
  findCategoryById,
  findCategoryByName,
  listCategories,
  updateCategory,
} from '../models/category.model';
import { categoryInputSchema } from '../validators/category.validators';

function toApiCategory(category: {
  id: number;
  name: string;
  slug: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}) {
  return {
    id: category.id,
    name: category.name,
    slug: category.slug,
    color: category.color,
    createdAt: category.createdAt,
    updatedAt: category.updatedAt,
  };
}

export async function getCategories(_req: Request, res: Response, next: NextFunction) {
  try {
    const categories = await listCategories();
    res.json(categories.map(toApiCategory));
  } catch (err) {
    next(err);
  }
}

export async function postCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos',
        },
      });
      return;
    }

    const duplicate = await findCategoryByName(parsed.data.name);
    if (duplicate) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Ya existe una categoría con ese nombre',
        },
      });
      return;
    }

    const created = await createCategory(parsed.data);
    res.status(201).json(toApiCategory(created));
  } catch (err) {
    next(err);
  }
}

export async function putCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Id inválido' },
      });
      return;
    }

    const parsed = categoryInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos',
        },
      });
      return;
    }

    const duplicate = await findCategoryByName(parsed.data.name, id);
    if (duplicate) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Ya existe una categoría con ese nombre',
        },
      });
      return;
    }

    const updated = await updateCategory(id, parsed.data);
    if (!updated) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Categoría no encontrada' },
      });
      return;
    }
    res.json(toApiCategory(updated));
  } catch (err) {
    next(err);
  }
}

export async function removeCategory(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Id inválido' },
      });
      return;
    }

    const existing = await findCategoryById(id);
    if (!existing) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Categoría no encontrada' },
      });
      return;
    }

    const futureCount = await countFutureEventsForCategory(id);
    if (futureCount > 0) {
      res.status(409).json({
        error: {
          code: 'CONFLICT',
          message:
            'No se puede eliminar la categoría mientras existan eventos futuros asociados',
        },
      });
      return;
    }

    const deleted = await deleteCategory(id);
    if (!deleted) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Categoría no encontrada' },
      });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
