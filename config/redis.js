import {createClient} from 'redis';

const redisClient = createClient({
  url: 'redis://localhost:6379',
});

redisClient.on('error', (error) => {
  console.error('Redis connection error:', error);
});

export {redisClient};
