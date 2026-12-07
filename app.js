import express from 'express';
const app = new express();
import router from './routes/index.js';
import { errorHandler } from './middleware/errorMiddleware.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './config/swagger.js';


//Middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//Routes
app.use(router)

//global error handler 
app.use(errorHandler);



app.listen(3000, () => {
    console.log("server is running on port 3000")
});