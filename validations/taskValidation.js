import Joi from 'joi';

const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(3).required(),
  description: Joi.string().optional(),
  priority: Joi.string().valid('low', 'medium', 'high').required(),
  dueDate: Joi.date().required(),
  status: Joi.string().valid('pending', 'completed').required(),
  reminderMinutes: Joi.number().integer().min(10).default(10),
  reminderSent: Joi.boolean().default(false),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(3),
  description: Joi.string().allow(''),
  priority: Joi.string().valid('low', 'medium', 'high'),
  dueDate: Joi.date(),
  status: Joi.string().valid('pending', 'completed'),
  reminderMinutes: Joi.number().integer().min(10).default(10),
  reminderSent: Joi.boolean().default(false),
}).min(1);

const taskQuerySchema = Joi.object({
  priority: Joi.string().valid('low', 'medium', 'high'),
  status: Joi.string().valid('pending', 'completed'),
  fromDate: Joi.date(),
  toDate: Joi.date(),
  sortBy: Joi.string().valid('dueDate', 'priority'),
  order: Joi.string().valid('ASC', 'DESC'),
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).default(10),
});

export {createTaskSchema, updateTaskSchema, taskQuerySchema};
