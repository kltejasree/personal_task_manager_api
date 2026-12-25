import express from 'express';
import router from './routes/index.js';
import {errorHandler} from './middleware/errorMiddleware.js';
import swaggerUi from 'swagger-ui-express';
import swaggerSpec from './swagger/swagger.js';
import logger from './utils/logger.js';
import {redisClient} from './connections/redis.js';
import config from './config/index.js';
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
app.listen(config.port, () => {
  logger.info(`Server is running on port ${config.port}`);
});

scheduleDailyDigest().catch((error) => {
  logger.error('Failed to schedule daily task digest:', error);
});
