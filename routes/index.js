import {Router} from 'express';
import registerRoute from './registerRoutes.js';
import {loginRoute} from './loginRoutes.js';
import {
  createTaskRoute,
  getTasksRoute,
  getTaskByIdRoute,
  updateTaskRoute,
  deleteTaskRoute,

} from './taskRoutes.js';
import {addCollaboratorRoute,
  removeCollaboratorRoute,
  getAllCollaboratorsRoute,
} from './taskCollaboratorRoutes.js';
const router = Router();

// Authentication routes

router.use('/auth', registerRoute);
router.use('/auth', loginRoute);

// Task routes

router.use('/', createTaskRoute);
router.use('/', getTasksRoute);
router.use('/', getTaskByIdRoute);
router.use('/', updateTaskRoute);
router.use('/', deleteTaskRoute);

// collaborator Routes

router.use('/tasks', addCollaboratorRoute);
router.use('/tasks', removeCollaboratorRoute);
router.use('/tasks', getAllCollaboratorsRoute);

export default router;
