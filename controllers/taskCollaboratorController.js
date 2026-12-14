import {addCollaborator, getAllCollaborators, removeCollaborator} from
  '../services/taskCollaboratorService.js';

const addCollaboratorController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const {email, role} = req.body;
    const userId = req.user.id;
    await addCollaborator(taskId, userId, email, role);
    return res.status(201).json({
      message: 'Colloborator added successfully',
    });
  } catch (error) {
    next(error);
  }
};

const getAllCollaboratorsController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    const allCollaborators = await getAllCollaborators(taskId, userId);
    return res.status(200).json({
      message: 'collaborators fetched Successfully',
      allCollaborators,
    });
  } catch (error) {
    next(error);
  }
};

const removeCollaboratorController = async (req, res, next) => {
  try {
    const {taskId, collaboratorId} = req.params;
    const userId = req.user.id;
    await removeCollaborator(taskId, userId, collaboratorId);
    return res.status(200).json({
      message: 'Collaborator Deleted Successfully',
    });
  } catch (error) {
    next(error);
  }
};

export {addCollaboratorController, removeCollaboratorController,
  getAllCollaboratorsController};
