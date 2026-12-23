import taskQueue from './taskQueue.js';

const addGoogleCalendarJob = async (jobName, data) => {
  return await taskQueue.add(jobName, data, {
    attempts: 3,
    backoff: {
      type: 'exponential',
      delay: 5000,
    },
    removeOnComplete: true,
    removeOnFail: false,
  });
};

const enqueueCalendarCreate = async (taskId, userId) => {
  return await addGoogleCalendarJob('addTaskToGoogleCalendar', {
    taskId,
    userId,
  });
};

const enqueueCalendarUpdate = async (taskId, userId) => {
  return await addGoogleCalendarJob('updateTaskInGoogleCalendar', {
    taskId,
    userId,
  });
};

const enqueueCalendarDelete = async (taskId, userId) => {
  return await addGoogleCalendarJob('deleteTaskFromGoogleCalendar', {
    taskId,
    userId,
  });
};

export {
  enqueueCalendarCreate,
  enqueueCalendarUpdate,
  enqueueCalendarDelete,
};
