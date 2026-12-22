import express from 'express';
import router from './routes/index.js';
import {errorHandler} from './middleware/errorMiddleware.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger/swagger.js';
import logger from './utils/logger.js';
import {redisClient} from './connections/redis.js';
import './workers/taskWorker.js';
import scheduleDailyDigest from './queues/dailyDigestJob.js';

const app = express();

// Middleware
app.use(express.json());
app.use(express.urlencoded({extended: true}));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Routes
app.use(router);

// Global error handler
app.use(errorHandler);

await redisClient.connect();
logger.info('Redis connceted successfully');
app.listen(3000, () => {
  logger.info('Server is running on port 3000');
});

scheduleDailyDigest().catch((error) => {
  logger.error('Failed to schedule daily task digest:', error);
});
