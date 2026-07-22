import path from 'node:path';
import express from 'express';
import { homeRouter } from './routes/home.routes';
import { apiRouter } from './routes/api.routes';
import { errorHandler, notFoundHandler } from './middlewares/error.middleware';

export function createApp() {
  const app = express();

  app.set('view engine', 'ejs');
  app.set('views', path.join(__dirname, 'views'));

  app.use(express.static(path.join(__dirname, 'public')));
  app.use(express.urlencoded({ extended: true }));
  app.use(express.json());

  app.use('/api', apiRouter);
  app.use('/', homeRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
