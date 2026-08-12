import { z } from 'zod';
import {
  compareMysqlDateTime,
  endOfDay,
  startOfDay,
  toMysqlDateTime,
} from '../utils/datetime';

const dateTimeInput = z
  .string()
  .min(1)
  .transform((value, ctx) => {
    try {
      return toMysqlDateTime(value);
    } catch {
      ctx.addIssue({ code: 'custom', message: 'Fecha/hora inválida' });
      return z.NEVER;
    }
  });

/** Accept positive int, null, empty string, or omit → null */
const optionalCategoryId = z.preprocess((value) => {
  if (value === undefined || value === null || value === '') return null;
  return value;
}, z.coerce.number().int().positive().nullable());

export const eventInputSchema = z
  .object({
    title: z.string().trim().min(1).max(150),
    description: z.string().trim().max(5000).nullable().optional(),
    startAt: dateTimeInput,
    endAt: dateTimeInput,
    allDay: z.boolean().optional().default(false),
    location: z.string().trim().max(150).nullable().optional(),
    categoryId: optionalCategoryId.optional().default(null),
  })
  .superRefine((data, ctx) => {
    let start = data.startAt;
    let end = data.endAt;
    if (data.allDay) {
      const startDay = start.slice(0, 10);
      const endDay = end.slice(0, 10);
      start = startOfDay(startDay);
      end = endOfDay(endDay);
    }
    if (compareMysqlDateTime(end, start) < 0) {
      ctx.addIssue({
        code: 'custom',
        path: ['endAt'],
        message: 'La fecha/hora de fin debe ser posterior o igual al inicio',
      });
    }
  })
  .transform((data) => {
    if (!data.allDay) return data;
    const startDay = data.startAt.slice(0, 10);
    const endDay = data.endAt.slice(0, 10);
    return {
      ...data,
      startAt: startOfDay(startDay),
      endAt: endOfDay(endDay),
    };
  });

export const eventRangeQuerySchema = z.object({
  from: dateTimeInput,
  to: dateTimeInput,
  categoryId: z.coerce.number().int().positive().optional(),
});

/** Listado por rango (`from`/`to`) o búsqueda por título (`q`). */
export const eventListQuerySchema = z
  .object({
    q: z.string().optional(),
    from: z.string().optional(),
    to: z.string().optional(),
    categoryId: z.coerce.number().int().positive().optional(),
  })
  .superRefine((data, ctx) => {
    const q = (data.q ?? '').trim();
    if (q.length > 0) {
      if (q.length > 150) {
        ctx.addIssue({
          code: 'custom',
          path: ['q'],
          message: 'Texto de búsqueda demasiado largo',
        });
      }
      return;
    }

    if (!data.from?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['from'],
        message: 'from es obligatorio',
      });
    } else {
      try {
        toMysqlDateTime(data.from);
      } catch {
        ctx.addIssue({
          code: 'custom',
          path: ['from'],
          message: 'Fecha/hora inválida',
        });
      }
    }

    if (!data.to?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['to'],
        message: 'to es obligatorio',
      });
    } else {
      try {
        toMysqlDateTime(data.to);
      } catch {
        ctx.addIssue({
          code: 'custom',
          path: ['to'],
          message: 'Fecha/hora inválida',
        });
      }
    }
  })
  .transform((data) => {
    const q = (data.q ?? '').trim();
    if (q.length > 0) {
      return { mode: 'search' as const, q };
    }
    return {
      mode: 'range' as const,
      from: toMysqlDateTime(data.from!),
      to: toMysqlDateTime(data.to!),
      categoryId: data.categoryId,
    };
  });

export type ParsedEventInput = z.infer<typeof eventInputSchema>;
export type ParsedEventListQuery = z.infer<typeof eventListQuerySchema>;
