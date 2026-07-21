import type { Request, Response, NextFunction } from 'express';
import { pingDatabase } from '../config/db';
import { env } from '../config/env';

export async function showHome(_req: Request, res: Response, next: NextFunction) {
  try {
    const dbConnected = await pingDatabase();
    res.render('home', {
      title: 'Inicio',
      brand: 'Schedder',
      dbConnected,
      dbHost: env.dbHost,
      dbPort: env.dbPort,
      dbName: env.dbName,
    });
  } catch (err) {
    next(err);
  }
}
