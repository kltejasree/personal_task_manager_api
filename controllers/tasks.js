import 'dotenv/config.js'
import {
    createTaskService,
    getAllTasksService,
    getParticularTaskService,
    updateTaskService,
    deleteTaskService
} from "../services/taskService.js";
import logger from '../utils/logger.js';


// Create Task
const createTask = async (req, res, next) => {
    try {
        const { title, description, priority, dueDate, status } = req.body;

        const newTask = await createTaskService(
            { 
                title, 
                description, 
                priority, 
                dueDate, 
                status 
            },
            req.user.id
        );
        logger.info(`Task created successfully by user ${req.user.id}`);
        return res.status(201).json({
            message: "Task saved Successfully",
            details: {
                title: newTask.title,
                status: newTask.status
            }
        });

    } catch (error) {
        next(error);
    }
};


// Get All Tasks
const getAllTasks = async (req, res, next) => {
    try {
        const {
            priority,
            status,
            fromDate,
            toDate,
            sortBy,
            order
        } = req.query;

        const tasks = await getAllTasksService(
            req.user.id,
            { priority, status, fromDate, toDate },
            sortBy,
            order
        );
        logger.info(`Tasks fetched successfully for user ${req.user.id}`);

        if (tasks.length === 0) {
            return res.status(200).json({
                message: "No Tasks Found"
            });
        }

        return res.status(200).json({
            message: "Tasks fetched successfully",
            tasks
        });

    } catch (error) {
        next(error)
    }
};


// Get Task by ID
const getParticularTask = async (req, res, next) => {
    try {
        const taskId = req.params.id;

        const task = await getParticularTaskService(
            taskId,
            req.user.id
        );

        if (!task) {
            return res.status(404).json({
                message: `No task found with this ID ${taskId}`
            });
        }

        logger.info(`Task ${req.params.id} fetched successfully by user ${req.user.id}`);
        return res.status(200).json({
            message: "Successfully fetched",
            task
        });

    } catch (error) {
        next(error)
    }
};


// Update Task
const updateTask = async (req, res, next) => {
    try {
        const taskId = req.params.id;

        const updatedDetails = await updateTaskService(
            taskId,
            req.user.id,
            req.body
        );

        if (!updatedDetails) {
            return res.status(404).json({
                message: `Task not found with ID ${taskId}`
            });
        }
        logger.info(`Task ${req.params.id} updated successfully by user ${req.user.id}`);

        return res.status(200).json({
            message: "Task details Updated Successfully",
            updatedDetails
        });

    } catch (error) {
        next(error)
    }
};


// Delete Task
const deleteTask = async (req, res, next) => {
    try {
        const taskId = req.params.id;

        const deletedTask = await deleteTaskService(
            taskId,
            req.user.id
        );

        if (deletedTask === 0) {
            return res.status(404).json({
                message: `Task not found with ID ${taskId}`
            });
        }
        logger.info(`Task ${req.params.id} deleted successfully by user ${req.user.id}`);
        return res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (error) {
        next(error)
    }
};


export {
    createTask,
    getAllTasks,
    getParticularTask,
    updateTask,
    deleteTask
};



