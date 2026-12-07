import express from 'express';
import { authMiddleware } from '../middleware/authMiddleware.js';
import {
    createTask,
    getAllTasks,
    getParticularTask,
    updateTask,
    deleteTask,
    
} from '../controllers/tasks.js';

const router = express.Router();

//create task Route
const createTaskRoute = router.post('/tasks', authMiddleware, createTask);

//getTasks
const getTasksRoute = router.get('/tasks', authMiddleware, getAllTasks);

//get specific task
const getTaskByIdRoute = router.get('/tasks/:id', authMiddleware, getParticularTask);

//update task
const updateTaskRoute = router.put('/tasks/:id', authMiddleware, updateTask);

//delete task
const deleteTaskRoute = router.delete('/tasks/:id', authMiddleware, deleteTask);




export {
    createTaskRoute,
    getTasksRoute,
    getTaskByIdRoute,
    updateTaskRoute,
    deleteTaskRoute,
   


};

