import { Router } from 'express';
import { showHome } from '../controllers/home.controller';

export const homeRouter = Router();

homeRouter.get('/', showHome);
