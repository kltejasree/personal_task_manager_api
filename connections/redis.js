import {createClient} from 'redis';
import config from '../config/index.js';

const redisClient = createClient({
  url: config.redis.redisURL,
});

redisClient.on('error', (error) => {
  console.error('Redis connection error:', error);
});

export {redisClient};
