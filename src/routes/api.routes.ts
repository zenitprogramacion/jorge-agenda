import { Router } from 'express';
import {
  createEvent,
  getEvent,
  listEvents,
  removeEvent,
  updateEvent,
} from '../controllers/events.controller';
import {
  getCategories,
  postCategory,
  putCategory,
  removeCategory,
} from '../controllers/categories.controller';

export const apiRouter = Router();

apiRouter.get('/events', listEvents);
apiRouter.post('/events', createEvent);
apiRouter.get('/events/:id', getEvent);
apiRouter.put('/events/:id', updateEvent);
apiRouter.delete('/events/:id', removeEvent);

apiRouter.get('/categories', getCategories);
apiRouter.post('/categories', postCategory);
apiRouter.put('/categories/:id', putCategory);
apiRouter.delete('/categories/:id', removeCategory);
