import type { Request, Response, NextFunction } from 'express';

export function notFoundHandler(_req: Request, res: Response) {
  res.status(404).render('error', {
    title: 'No encontrado',
    brand: 'Schedder',
    status: 404,
    message: 'La página solicitada no existe.',
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction,
) {
  console.error(err);
  const message =
    err instanceof Error ? err.message : 'Ocurrió un error inesperado.';
  res.status(500).render('error', {
    title: 'Error',
    brand: 'Schedder',
    status: 500,
    message,
  });
}
