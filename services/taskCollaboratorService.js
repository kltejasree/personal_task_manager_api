import sequelize from '../connections/database.js';
import {User, Task, TaskCollaborator} from '../models/index.js';
import AppError from '../utils/appError.js';
import {addCollaboratorSchema} from
  '../validations/taskCollaboratorValidation.js';
import createAuditLog from './auditLogService.js';

// add collaborator
const addCollaborator = async (taskId, requesterId, email, role) => {
  const {error, value} = addCollaboratorSchema.validate({email, role});

  if (error) {
    throw new AppError(error.details[0].message, 400);
  };
  // Find the task that the owner wants to share
  const task = await Task.findByPk(taskId);

  if (!task) {
    throw new AppError(`Task doesn't exist`, 404);
  }

  // Make sure the logged-in user owns this task
  if (task.userId !== requesterId) {
    throw new AppError('Only the task owner can add collaborators', 403);
  }

  // Find the registered user who will receive access to the task
  const invitedUser = await User.findOne({
    where: {
      email: value.email,
    },
  });

  if (!invitedUser) {
    throw new AppError(`User doesn't exist`, 404);
  }

  // Prevent the task owner from adding themselves as a collaborator
  if (invitedUser.id === task.userId) {
    throw new AppError('You cannot add yourself as a collaborator', 400);
  }

  // Check whether this user has already been added to this task
  const duplicateCollaborator = await TaskCollaborator.findOne({
    where: {
      taskId,
      userId: invitedUser.id,
    },
  });

  if (duplicateCollaborator) {
    throw new AppError('User is already a collaborator', 409);
  }

  // Add the invited user to the task with the assigned role
  const newCollaborator = await sequelize.transaction(async (transaction) => {
    const collaborator = await TaskCollaborator.create({
      taskId,
      userId: invitedUser.id,
      role: value.role,
    },
    {transaction},
    );

    await createAuditLog(
        requesterId,
        taskId,
        'Collaborator Added',
        {
          collaboratorUserId: collaborator.userId,
          role: collaborator.role,
        },
        transaction,
    );
    return collaborator;
  });


  return newCollaborator;
};
// Get collaborators associated with a particular taskId

const getAllCollaborators = async (taskId, userId) => {
  const getOwner = await Task.findOne({
    where: {
      id: taskId,
    },
  });
  if (!getOwner) {
    throw new AppError('Task not found', 404);
  }

  if (getOwner.userId !== userId) {
    throw new AppError(`Only owner can see the collaborators`, 403);
  }
  const collaborators = await TaskCollaborator.findAll({
    where: {
      taskId: taskId,
    },
  });
  if (collaborators.length === 0) {
    throw new AppError(`No collaborators
      found for this task`, 404);
  }
  return collaborators;
};

// Remove Collaborator
const removeCollaborator = async (taskId, requesterId, collaboratorId) => {
  const task = await Task.findByPk(taskId);
  if (!task) {
    throw new AppError(`Task doesn't exist`, 404);
  };

  if (task.userId !== requesterId) {
    throw new AppError('only the task owner can remove collaborator', 403);
  }

  const deleteCollaborator = await
  sequelize.transaction(async (transaction) => {
    const collaborator = await TaskCollaborator.findOne({
      where: {
        taskId: taskId,
        id: collaboratorId,

      },
      transaction,
      lock: transaction.LOCK.UPDATE,
    });
    if (!collaborator) {
      throw new AppError('Collaborator not found for this task', 404);
    }
    await createAuditLog(
        requesterId,
        taskId,
        'collaborator removed',
        {
          collaboratorUserId: collaborator.userId,
          role: collaborator.role,
        },
        transaction,
    );
    await collaborator.destroy({transaction});
    return collaborator;
  });
  return deleteCollaborator;
};

export {addCollaborator, removeCollaborator, getAllCollaborators};
