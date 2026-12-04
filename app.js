import express from 'express';
const app = new express();
import registerRoute from './routes/registerRoute.js';
import { loginRoute } from './routes/loginRoute.js';
import {
    createTaskRoute,
    getTasksRoute,
    getTaskByIdRoute,
    updateTaskRoute,
    deleteTaskRoute
} from './routes/taskRoute.js'

//Middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));

//Routes
app.use('/auth', registerRoute)
app.use('/auth', loginRoute)
app.use('/', createTaskRoute)
app.use('/', getTasksRoute)
app.use('/', getTaskByIdRoute)
app.use('/', updateTaskRoute)
app.use('/', deleteTaskRoute)



app.listen(3000, () => {
    console.log("server is running on port 3000")
})