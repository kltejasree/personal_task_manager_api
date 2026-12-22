import express from 'express';
import {authMiddleware} from '../../middleware/authMiddleware.js';
import {addTaskToGoogleCalendarController,
  deleteTaskFromGoogleCalendarController}
  from '../../controllers/googleIntegration/googleCalendarController.js';
const router = express.Router();
const addTaskToGoogleCalendarRoute = router.post(
    '/tasks/:taskId',
    authMiddleware, addTaskToGoogleCalendarController);

const deleteTaskFromGoogleCalendarRoute = router.delete(
    '/tasks/:taskId',
    authMiddleware,
    deleteTaskFromGoogleCalendarController,
);

export {addTaskToGoogleCalendarRoute, deleteTaskFromGoogleCalendarRoute};
