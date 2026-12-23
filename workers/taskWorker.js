import {Worker} from 'bullmq';
import bullmqRedis from '../connections/bullmqRedis.js';
import {Task, User} from '../models/index.js';
import AppError from '../utils/appError.js';
import {sendTaskReminderEmail} from '../services/emailService.js';
import generateDailyDigest from '../services/digestService.js';
import logger from '../utils/logger.js';
import {
  addTaskToGoogleCalendar,
  updateTaskInGoogleCalendar,
  deleteTaskFromGoogleCalendar,
} from '../services/googleIntegration/googleCalenderService.js';

const taskWorker = new Worker(
    'taskQueue',
    async (job) => {
      if (job.name === 'sendTaskReminder') {
        logger.info('worker received job');
        const {taskId, userId} = job.data;
        const task = await Task.findOne({
          where: {
            id: taskId,
            userId: userId,
          },
        });
        if (!task) {
          return;
        }
        if (task.status !== 'pending' || task.reminderSent ||
          !task.reminderMinutes || !task.dueDate) {
          return;
        }

        const user = await User.findOne({
          where: {
            id: userId,
          },
        });

        if (!user) {
          throw new AppError('User not found', 404);
        }

        await sendTaskReminderEmail(user.email, task);

        await task.update({
          reminderSent: true,
        });
      } else if (job.name === 'sendDailyTaskDigest') {
        logger.info('Daily digest job received', {
          jobId: job.id,
          attemptsMade: job.attemptsMade,
        });

        try {
          await generateDailyDigest();
          logger.info('Daily task digest completed', {
            jobId: job.id,
          });
        } catch (error) {
          logger.error('Daily digest failed', {
            jobId: job.id,
            attemptsMade: job.attemptsMade,
            error: error.message,
          });
          throw error;
        }
      } else if (job.name === 'addTaskToGoogleCalendar') {
        const {taskId, userId} = job.data;

        logger.info('Google Calendar create job received', {taskId, userId});

        await addTaskToGoogleCalendar(taskId, userId);

        logger.info('Google Calendar event created successfully', {
          taskId,
          userId,
        });
      } else if (job.name === 'updateTaskInGoogleCalendar') {
        const {taskId, userId} = job.data;

        logger.info('Google Calendar update job received', {taskId, userId});

        const task = await Task.findOne({
          where: {
            id: taskId,
            userId,
          },
        });

        if (!task) {
          logger.info('Task not found. Skipping calendar update', {taskId});
          return;
        }

        await updateTaskInGoogleCalendar(taskId, userId, task);

        logger.info('Google Calendar event updated successfully', {
          taskId,
          userId,
        });
      } else if (job.name === 'deleteTaskFromGoogleCalendar') {
        const {taskId, userId} = job.data;

        logger.info('Google Calendar delete job received', {taskId, userId});

        await deleteTaskFromGoogleCalendar(taskId, userId);

        logger.info('Google Calendar event deleted successfully', {
          taskId,
          userId,
        });
      }
    },
    {
      connection: bullmqRedis,
    },
);

export default taskWorker;
