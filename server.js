import app from './app.js';
import config from './config/index.js';
import logger from './utils/logger.js';
import {redisClient} from './connections/redis.js';
import scheduleDailyDigest from './queues/dailyDigestJob.js';

const startServer = async () => {
  try {
    // Connect to Redis
    await redisClient.connect();
    logger.info('Redis connected successfully');

    // Start Express server
    app.listen(config.port, () => {
      logger.info(`Server is running on port ${config.port}`);
    });

    // Schedule daily digest
    scheduleDailyDigest().catch((error) => {
      logger.error('Failed to schedule daily task digest:', error);
    });
  } catch (error) {
    logger.error('Failed to start server:', error);
    process.exit(1);
  }
};

startServer();
