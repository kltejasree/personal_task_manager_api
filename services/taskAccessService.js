import {Task, TaskCollaborator} from '../models/index.js';
import AppError from '../utils/appError.js';

const checkTaskAccess = async (taskId, userId) => {
  const task = await Task.findByPk(taskId);
  if (!task) {
    throw new AppError(`Task doesn't exist`, 404);
  }

  if (userId === task.userId) {
    return 'owner';
  }

  const getCollaborator = await TaskCollaborator.findOne({
    where: {
      taskId: taskId,
      userId: userId,
    },
  });
  if (!getCollaborator) {
    throw new AppError('User does not have access to this task', 403);
  }
  return getCollaborator.role;
};

export {checkTaskAccess};
