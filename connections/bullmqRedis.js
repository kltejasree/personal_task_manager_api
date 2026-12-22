import IORedis from 'ioredis';

const bullmqRedis = new IORedis({
  host: 'localhost',
  port: 6379,
  maxRetriesPerRequest: null,
});

export default bullmqRedis;
