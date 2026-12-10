import {Task} from '../models/index.js';
import sequelize from '../config/database.js';
import {Op} from 'sequelize';
import AppError from '../utils/appError.js';
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../validations/taskValidation.js';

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

  const whereCondition = {
    userId,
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

  return {tasks, totalTasks, totalPages};
};

// Get Particular Task
const getParticularTaskService = async (taskId, userId) => {
  const task = await Task.findOne({
    where: {
      id: taskId,
      userId,
    },
  });

  return task;
};

// Update Task
const updateTaskService = async (taskId, userId, taskData) => {
  const {error, value} = updateTaskSchema.validate(taskData);

  if (error) {
    throw new AppError(error.details[0].message, 400);
  }

  const updatedTask = await Task.update(value, {
    where: {
      id: taskId,
      userId,
    },
  });

  if (updatedTask[0] === 0) {
    return null;
  }

  const updatedDetails = await Task.findOne({
    where: {
      id: taskId,
      userId,
    },
  });

  return updatedDetails;
};

// Delete Task
const deleteTaskService = async (taskId, userId) => {
  const deletedTask = await Task.destroy({
    where: {
      id: taskId,
      userId,
    },
  });

  return deletedTask;
};

export {
  createTaskService,
  getAllTasksService,
  getParticularTaskService,
  updateTaskService,
  deleteTaskService,
};
