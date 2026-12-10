import express from 'express';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {
  createTask,
  getAllTasks,
  getParticularTask,
  updateTask,
  deleteTask,
} from '../controllers/taskController.js';

const router = express.Router();

// Create task route
const createTaskRoute = router.post('/tasks', authMiddleware, createTask);

// Get all tasks
const getTasksRoute = router.get('/tasks', authMiddleware, getAllTasks);

// Get a specific task
const getTaskByIdRoute = router.get(
    '/tasks/:id', authMiddleware, getParticularTask);

// Update task
const updateTaskRoute = router.put('/tasks/:id', authMiddleware, updateTask);

// Delete task
const deleteTaskRoute = router.delete('/tasks/:id', authMiddleware, deleteTask);

export {
  createTaskRoute,
  getTasksRoute,
  getTaskByIdRoute,
  updateTaskRoute,
  deleteTaskRoute,
};
