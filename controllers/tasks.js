
import { Task } from "../models/index.js";

//create Task
const createTask = async(req, res) => {
    try {
        const {title, description, priority, dueDate, status} = req.body;
      
        if(!title || !priority || !dueDate || !status) {
            return res.status(400).json({
                message: "All fields are required"
            })
        }

        const priorityValues = ["low", "high", "medium"];
        if(!priorityValues.includes(priority)) {
            return res.status(400).json({
                message: `prority values should be in ${priorityValues.join(', ')}`
            })
        }

        const statusValues = ["pending", "completed"];
        if(!statusValues.includes(status)) {
            return res.status(400).json({
                message: `status values should be in ${statusValues.join(', ')}`
            })
        }
        const newTask = await Task.create({
            title,
            description,
            priority,
            dueDate,
            status,
            userId: req.user.id

        })

        return res.status(201).json({
            message: "Task saved Successfully",
            details: {
                "title": newTask.title,
                status: newTask.status

            }
        })
    } catch(error) {
    console.log("Create Task Error:", error);

    return res.status(500).json({
        message: error.message
    });
}

}

//getTasks


const getAllTasks = async(req, res) => {
    try {
        const tasks = await Task.findAll({
            where: {
                userId: req.user.id
            }
        })

        if(tasks.length === 0) {
            return res.status(200).json({
                message: 'No Tasks Found with your ID'
            })
        }

        return res.status(200).json({
            message: "Tasks fetched successfully",
            tasks
        });
        
    } catch(error) {
        res.status(500).json({
            message: 'Something went wrong'
        })
    }
}



//get Specific Task

const getParticularTask = async(req, res) => {
    const taskId = req.params.id;
    try {
        
        const task = await Task.findOne({
            where: {
                id: taskId,
                userId: req.user.id
            }
        })

        if(!task) {
            return res.status(400).json({
                message: `No task found with this ID ${taskId}`
            })
        }

        return res.status(200).json({
            message: 'successfully fetched',
            task
        })

        
    } catch(err) {
        console.log(err)
    }
}

//update task


const updateTask = async (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id
    try {
        if(taskId && userId) {
            const {title, description, priority, dueDate, status} = req.body;
            const updateTask = await Task.update(
                {
                    title: title,
                    description: description,
                    priority: priority,
                    dueDate: dueDate,
                    status: status

                },
                {
                    where: {
                        id: taskId,
                        userId: userId
                    }
                }
            )

            if(updateTask[0] !== 0) {
                const updatedDetails = await Task.findOne({
                    where: {
                        id: taskId,
                        userId: userId
                    }
                })
            
                return res.status(200).json({
                    message: "Task details Updated Successfully",
                    updatedDetails
                })
            } else {
                return res.status(404).json({
                    message: `Task not found with ID ${taskId}. Please provide a valid task ID.`
                })
            } 

        } else {
            return res.status(400).json({
                message: "Unable to update task. Valid task ID and authenticated user information are required."
            })

        }
        
    } catch(err) {
        console.log("Update Task Error:", err);
        res.status(500).json({
            message: 'Internal Server Error'
        })
    }

}

//delete task


const deleteTask = async (req, res) => {
    const taskId = req.params.id;
    const userId = req.user.id

    try {
        const deletedTask = await Task.destroy({
            where: {
                id: taskId,
                userId: userId
            }
        });

        if (deletedTask === 0) {
            return res.status(404).json({
                message: `Task not found with ID ${taskId}`
            });
        }

        return res.status(200).json({
            message: "Task deleted successfully"
        });

    } catch (err) {
        console.log("Delete Task Error:", err);

        return res.status(500).json({
            message: "Internal Server Error"
        });
    }
}; 


export {
    createTask,
    getAllTasks,
    getParticularTask,
    updateTask,
    deleteTask
}







