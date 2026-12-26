import express from 'express';
import router from './routes/index.js';
import {errorHandler} from './middleware/errorMiddleware.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger/swagger.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));

// Swagger documentation
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use(router);

// Global error handler
app.use(errorHandler);

export default app;
