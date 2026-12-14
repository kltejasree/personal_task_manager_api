import express from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {addCollaboratorController, removeCollaboratorController,
  getAllCollaboratorsController} from
  '../controllers/taskCollaboratorController.js';
const router = express.Router();
const addCollaboratorRoute = router.post('/:taskId/collaborators',
    authMiddleware,
    addCollaboratorController);

const getAllCollaboratorsRoute = router.get('/:taskId/collaborators',
    authMiddleware,
    getAllCollaboratorsController,
);

const removeCollaboratorRoute = router.delete(
    '/:taskId/collaborators/:collaboratorId',
    authMiddleware,
    removeCollaboratorController,
);

export {addCollaboratorRoute, removeCollaboratorRoute,
  getAllCollaboratorsRoute};
