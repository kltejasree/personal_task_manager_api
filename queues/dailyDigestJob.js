import taskQueue from '../queues/taskQueue.js';
import logger from '../utils/logger.js';

const scheduleDailyDigest = async () => {
  await taskQueue.upsertJobScheduler(
      'daily-task-digest',
      {
        pattern: '54 16 * * *',
        tz: 'Asia/Kolkata',
      },
      {
        name: 'sendDailyTaskDigest',
        data: {},
        opts: {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 5000,
          },
          removeOnComplete: true,
          removeOnFail: false,
        },
      },
  );
  logger.info('Daily task digest scheduled for 9 AM');
};

export default scheduleDailyDigest;
