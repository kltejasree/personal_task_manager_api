import IORedis from 'ioredis';
import config from '../config/index.js';

const bullmqRedis = new IORedis(
    config.redis.redisURL,
    {
      maxRetriesPerRequest: null,
    },
);

export default bullmqRedis;
