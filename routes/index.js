import { Router } from 'express';
import registerRoute from './registerRoute.js';
import { loginRoute } from './loginRoute.js';
import {
    createTaskRoute,
    getTasksRoute,
    getTaskByIdRoute,
    updateTaskRoute,
    deleteTaskRoute,

} from './taskRoute.js';
const router = Router();

//Authentication routes
router.use('/auth', registerRoute);
router.use('/auth', loginRoute);

//Task routes
router.use('/', createTaskRoute);
router.use('/', getTasksRoute);
router.use('/', getTaskByIdRoute);
router.use('/', updateTaskRoute);
router.use('/', deleteTaskRoute);

export default router;