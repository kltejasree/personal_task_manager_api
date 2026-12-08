import Joi from 'joi';

const createTaskSchema = Joi.object({
  title: Joi.string().trim().min(3).required(),
  description: Joi.string().optional(),
  priority: Joi.string().valid('low', 'medium', 'high').required(),
  dueDate: Joi.date().required(),
  status: Joi.string().valid('pending', 'completed').required(),
});

const updateTaskSchema = Joi.object({
  title: Joi.string().trim().min(3),
  description: Joi.string().allow(''),
  priority: Joi.string().valid('low', 'medium', 'high'),
  dueDate: Joi.date(),
  status: Joi.string().valid('pending', 'completed'),
}).min(1);

const taskQuerySchema = Joi.object({
  priority: Joi.string().valid('low', 'medium', 'high'),
  status: Joi.string().valid('pending', 'completed'),
  fromDate: Joi.date(),
  toDate: Joi.date(),
  sortBy: Joi.string().valid('dueDate', 'priority'),
  order: Joi.string().valid('ASC', 'DESC'),
});

export {createTaskSchema, updateTaskSchema, taskQuerySchema};
