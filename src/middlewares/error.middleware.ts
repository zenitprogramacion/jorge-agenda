import type { Request, Response, NextFunction } from 'express';

function wantsJson(req: Request): boolean {
  return req.path.startsWith('/api') || req.xhr || (req.accepts('json') === 'json' && !req.accepts('html'));
}

export function notFoundHandler(req: Request, res: Response) {
  if (wantsJson(req)) {
    res.status(404).json({
      error: { code: 'NOT_FOUND', message: 'Recurso no encontrado' },
    });
    return;
  }
  res.status(404).render('error', {
    title: 'No encontrado',
    brand: 'Schedder',
    status: 404,
    message: 'La página solicitada no existe.',
  });
}

export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(err);
  const message =
    err instanceof Error ? err.message : 'Ocurrió un error inesperado.';

  if (wantsJson(req)) {
    res.status(500).json({
      error: { code: 'INTERNAL_ERROR', message },
    });
    return;
  }

  res.status(500).render('error', {
    title: 'Error',
    brand: 'Schedder',
    status: 500,
    message,
  });
}
