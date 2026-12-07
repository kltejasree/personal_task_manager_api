import { Task } from "../models/index.js";
import sequelize from "../config/database.js";
import { Op } from "sequelize";
import AppError from "../utils/AppError.js";

// Create Task
const createTaskService = async (taskData, userId) => {

    const { title, priority, dueDate, status } = taskData;

    // Required field validation
    if (!title || !priority || !dueDate || !status) {
        
        throw new AppError("All fields are required", 400);
    };

    // Priority validation
    const priorityValues = ["low", "high", "medium"];

    if (!priorityValues.includes(priority)) {
       
        throw new AppError(
            `Priority values should be in ${priorityValues.join(', ')}`,400
        
        );
    };

    // Status validation
    const statusValues = ["pending", "completed"];

    if (!statusValues.includes(status)) {
        throw new AppError(
            `Status values should be in ${statusValues.join(', ')}`, 400
        );
    };

    if(dueDate && isNaN(Date.parse(dueDate))) {
        throw new AppError("Invalid due date", 400)
    };

    const newTask = await Task.create({
        ...taskData,
        userId
    });

    return newTask;
};


// Get All Tasks
const getAllTasksService = async (userId, filters, sortBy, order) => {

    const whereCondition = {
        userId
    };

    const { priority, status, fromDate, toDate } = filters;

    if (priority) {
        whereCondition.priority = priority;
    };

    if (status) {
        whereCondition.status = status;
    };

    // Date filtering
    if (fromDate && toDate) {
        whereCondition.dueDate = {
            [Op.between]: [fromDate, toDate]
        };
    } else if (fromDate) {
        whereCondition.dueDate = {
            [Op.gte]: fromDate
        };
    } else if (toDate) {
        whereCondition.dueDate = {
            [Op.lte]: toDate
        };
    };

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
            order === 'DESC' ? 'DESC' : 'ASC'
        ]);
    } else if (sortBy && order) {
        orderCondition.push([sortBy, order]);
    };

    const tasks = await Task.findAll({
        where: whereCondition,
        order: orderCondition
    });

    return tasks;
};


// Get Particular Task
const getParticularTaskService = async (taskId, userId) => {

    const task = await Task.findOne({
        where: {
            id: taskId,
            userId
        }
    });

    return task;
};


// Update Task
const updateTaskService = async (taskId, userId, taskData) => {
    if(!taskData || Object.keys(taskData).length === 0) {
        throw new AppError("At least one field is required", 400)
    };

    const allowedFields = ['title', 'description', 'priority', 'dueDate', 'status'];
    const fields = Object.keys(taskData);
    const invalidFields = fields.filter(
        field => !allowedFields.includes(field)
    );
    if(invalidFields.length > 0) {
        throw new AppError(`You cannot update these fields: ${invalidFields.join(', ')}`, 400)
    };
    

    const priority = ["low", "high", "medium"];
    if(taskData.priority && !priority.includes(taskData.priority)) {
        throw new AppError(`Priority values must be in ${priority.join(', ')}`, 400)
    };

    const status = ["pending", "completed"];
    if(taskData.status && !status.includes(taskData.status)) {
        throw new AppError(`Status Values must be in ${status.join(', ')}`, 400)
    };

    if(taskData.dueDate && isNaN(Date.parse(taskData.dueDate))) {
        throw new AppError("Invalid due date", 400)
    };
    const updatedTask = await Task.update(
        taskData,
        {
            where: {
                id: taskId,
                userId
            }
        }
    );

    if (updatedTask[0] === 0) {
        return null;
    };

    const updatedDetails = await Task.findOne({
        where: {
            id: taskId,
            userId
        }
    });

    return updatedDetails;
};


// Delete Task
const deleteTaskService = async (taskId, userId) => {

    const deletedTask = await Task.destroy({
        where: {
            id: taskId,
            userId
        }
    });

    return deletedTask;
};


export {
    createTaskService,
    getAllTasksService,
    getParticularTaskService,
    updateTaskService,
    deleteTaskService
};