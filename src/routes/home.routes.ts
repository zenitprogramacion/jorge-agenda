import { Router } from 'express';
import { showCalendar } from '../controllers/calendar.controller';

export const homeRouter = Router();

homeRouter.get('/', showCalendar);
