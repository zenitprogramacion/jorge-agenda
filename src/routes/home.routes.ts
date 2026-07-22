import { Router } from 'express';
import { showCalendar } from '../controllers/calendar.controller';
import { showCategories } from '../controllers/categories-page.controller';

export const homeRouter = Router();

homeRouter.get('/', showCalendar);
homeRouter.get('/categories', showCategories);
