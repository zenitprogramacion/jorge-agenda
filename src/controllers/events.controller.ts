import type { Request, Response, NextFunction } from 'express';
import * as eventModel from '../models/event.model';
import { findCategoryById } from '../models/category.model';
import {
  eventInputSchema,
  eventListQuerySchema,
} from '../validators/event.validators';
import { fromMysqlDateTime } from '../utils/datetime';
import type { EventItem, EventWithCategory } from '../models/types';

function toApiEvent(
  event: EventItem &
    Partial<Pick<EventWithCategory, 'categorySlug' | 'categoryColor' | 'categoryName'>>,
) {
  const startAt = event.startAt.includes('T')
    ? event.startAt
    : fromMysqlDateTime(event.startAt);
  const endAt = event.endAt.includes('T')
    ? event.endAt
    : fromMysqlDateTime(event.endAt);

  return {
    id: event.id,
    title: event.title,
    description: event.description,
    startAt,
    endAt,
    allDay: event.allDay,
    location: event.location,
    categoryId: event.categoryId,
    createdAt: event.createdAt,
    updatedAt: event.updatedAt,
    ...(event.categorySlug
      ? {
          categorySlug: event.categorySlug,
          categoryColor: event.categoryColor,
          categoryName: event.categoryName,
        }
      : {}),
  };
}

async function assertCategoryIfPresent(
  categoryId: number | null | undefined,
  res: Response,
): Promise<boolean> {
  if (categoryId == null) return true;
  const category = await findCategoryById(categoryId);
  if (!category) {
    res.status(400).json({
      error: { code: 'VALIDATION_ERROR', message: 'La categoría no existe' },
    });
    return false;
  }
  return true;
}

export async function listEvents(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = eventListQuerySchema.safeParse(req.query);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Parámetros inválidos',
        },
      });
      return;
    }

    if (parsed.data.mode === 'search') {
      const events = await eventModel.findEventsByTitle(parsed.data.q);
      res.json(events.map(toApiEvent));
      return;
    }

    const { from, to, categoryId } = parsed.data;
    const events = await eventModel.findEventsInRange(from, to, categoryId);
    res.json(events.map(toApiEvent));
  } catch (err) {
    next(err);
  }
}

export async function getEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Id inválido' },
      });
      return;
    }
    const event = await eventModel.findEventById(id);
    if (!event) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Evento no encontrado' },
      });
      return;
    }
    res.json(toApiEvent(event));
  } catch (err) {
    next(err);
  }
}

export async function createEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const parsed = eventInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos',
        },
      });
      return;
    }
    if (!(await assertCategoryIfPresent(parsed.data.categoryId, res))) return;
    const created = await eventModel.createEvent(parsed.data);
    res.status(201).json(toApiEvent(created));
  } catch (err) {
    next(err);
  }
}

export async function updateEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Id inválido' },
      });
      return;
    }
    const parsed = eventInputSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        error: {
          code: 'VALIDATION_ERROR',
          message: parsed.error.issues[0]?.message ?? 'Datos inválidos',
        },
      });
      return;
    }
    if (!(await assertCategoryIfPresent(parsed.data.categoryId, res))) return;
    const updated = await eventModel.updateEvent(id, parsed.data);
    if (!updated) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Evento no encontrado' },
      });
      return;
    }
    res.json(toApiEvent(updated));
  } catch (err) {
    next(err);
  }
}

export async function removeEvent(req: Request, res: Response, next: NextFunction) {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      res.status(400).json({
        error: { code: 'VALIDATION_ERROR', message: 'Id inválido' },
      });
      return;
    }
    const deleted = await eventModel.deleteEvent(id);
    if (!deleted) {
      res.status(404).json({
        error: { code: 'NOT_FOUND', message: 'Evento no encontrado' },
      });
      return;
    }
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}
