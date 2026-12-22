import {Queue} from 'bullmq';
import bullmqRedis from '../connections/bullmqRedis.js';

const taskQueue = new Queue('taskQueue', {
  connection: bullmqRedis,
});

export default taskQueue;
