import {Task, TaskCollaborator} from '../models/index.js';
import sequelize from '../connections/database.js';
import {Op} from 'sequelize';
import AppError from '../utils/appError.js';
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../validations/taskValidation.js';
import {checkTaskAccess} from './taskAccessService.js';
import {updateTaskInGoogleCalendar} from
  './googleIntegration/googleCalenderService.js';
import {redisClient} from '../connections/redis.js';
import logger from '../utils/logger.js';
import {scheduleTaskReminder, cancelTaskReminder}
  from '../queues/taskReminderJob.js';

// Create Task
const createTaskService = async (taskData, userId) => {
  const {error, value} = createTaskSchema.validate(taskData);

  if (error) {
    throw new AppError(error.details[0].message, 400);
  }

  const newTask = await Task.create({
    ...value,
    userId,
  });
  await scheduleTaskReminder(newTask);

  return newTask;
};

// Get All Tasks
const getAllTasksService = async (userId, filters = {}, sortBy, order) => {
  const {error, value} = taskQuerySchema.validate({
    ...filters,
    sortBy,
    order,
  });


  if (error) {
    throw new AppError(error.details[0].message, 400);
  }

  const cacheKey = `tasks:${userId}:${JSON.stringify({
    priority: value.priority || null,
    status: value.status || null,
    fromDate: value.fromDate || null,
    toDate: value.toDate || null,
    sortBy: value.sortBy || null,
    order: value.order || null,
    page: value.page,
    limit: value.limit,
  })}`;

  const cachedTasks = await redisClient.get(cacheKey);
  if (cachedTasks) {
    logger.info('Tasks fetched from cache');
    return JSON.parse(cachedTasks);
  }
  const collaboratorTasks = await TaskCollaborator.findAll({
    where: {
      userId: userId,
    },
    attributes: ['taskId', 'role'],
  });

  const getCollaboratorTaskIds = collaboratorTasks.map((
    (collaborator) => collaborator.taskId),
  );

  const whereCondition = {
    [Op.or]: [
      {userId},
      {id: {[Op.in]: getCollaboratorTaskIds}},
    ],
  };

  const {priority, status, fromDate, toDate, page, limit} = value;
  const offset = (page - 1) * limit;

  if (fromDate && toDate && fromDate > toDate) {
    throw new AppError('From date cannot be greater than to date', 400);
  }

  if (priority) {
    whereCondition.priority = priority;
  }

  if (status) {
    whereCondition.status = status;
  }


  // Date filtering
  if (fromDate && toDate) {
    whereCondition.dueDate = {
      [Op.between]: [fromDate, toDate],
    };
  } else if (fromDate) {
    whereCondition.dueDate = {
      [Op.gte]: fromDate,
    };
  } else if (toDate) {
    whereCondition.dueDate = {
      [Op.lte]: toDate,
    };
  }

  // Sorting
  const orderCondition = [];

  if (sortBy === 'priority') {
    orderCondition.push([
      sequelize.literal(`
        CASE
          WHEN priority = 'high' THEN 1
          WHEN priority = 'medium' THEN 2
          WHEN priority = 'low' THEN 3
        END
      `),
      order === 'DESC' ? 'DESC' : 'ASC',
    ]);
  } else if (sortBy && order) {
    orderCondition.push([sortBy, order]);
  }


  const tasks = await Task.findAll({
    where: whereCondition,
    order: orderCondition,
    limit: limit,
    offset: offset,
  });
  const totalTasks = await Task.count({
    where: whereCondition,
  });

  const totalPages = Math.ceil(totalTasks / limit);

  const allTasksDetails = tasks.map((task) => {
    const collaborator = collaboratorTasks.find((collaboratorTask) =>
      Number(collaboratorTask.taskId) === Number(task.id),
    );
    if (task.userId === userId) {
      return {
        ...task.toJSON(),
        role: 'owner',
      };
    }
    return {
      ...task.toJSON(),
      role: collaborator.role,
    };
  });

  const result = {allTasksDetails, totalTasks, totalPages};
  await redisClient.set(
      cacheKey,
      JSON.stringify(result),
      {
        EX: 60,
      },
  );
  return result;
};

// Get Particular Task
const getParticularTaskService = async (taskId, userId) => {
  const role = await checkTaskAccess(taskId, userId);
  const task = await Task.findOne({
    where: {
      id: taskId,
    },
  });
  return {
    ...task.toJSON(),
    role,
  };
};

// Update Task
const updateTaskService = async (taskId, userId, taskData) => {
  const {error, value} = updateTaskSchema.validate(taskData);
  if (error) {
    throw new AppError(error.details[0].message, 400);
  }
  const role = await checkTaskAccess(taskId, userId);
  if (role !== 'owner' && role !== 'editor') {
    throw new AppError(`you don't have access to update the task`, 403);
  };

  await Task.update(value, {
    where: {
      id: taskId,
    },
  });

  const updatedTask = await Task.findOne({
    where: {
      id: taskId,
    },
  });

  await updateTaskInGoogleCalendar(taskId, userId, updatedTask);
  await scheduleTaskReminder(updatedTask);

  return {
    updatedTask,
    role,
  };
};

// Delete Task
const deleteTaskService = async (taskId, userId) => {
  const role = await checkTaskAccess(taskId, userId);

  if (role !== 'owner') {
    throw new AppError(`you don't have access to delete the task`, 403);
  }

  const deletedTask = await Task.destroy({
    where: {
      id: taskId,
      userId,
    },
  });

  if (deletedTask) {
    await cancelTaskReminder(taskId);
  }

  return deletedTask;
};

export {
  createTaskService,
  getAllTasksService,
  getParticularTaskService,
  updateTaskService,
  deleteTaskService,
};
