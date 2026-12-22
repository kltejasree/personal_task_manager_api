import taskQueue from '../queues/taskQueue.js';

const scheduleTaskReminder = async (task) => {
  const jobId = `task-reminder-${task.id}`;

  // Remove existing reminder job
  const existingJob = await taskQueue.getJob(jobId);

  if (existingJob) {
    await existingJob.remove();
  }

  if (task.status !== 'pending' ||
    !task.dueDate || task.reminderMinutes === null) {
    return;
  }

  const dueDate = new Date(task.dueDate).getTime();

  const reminderTime =
    dueDate - Number(task.reminderMinutes) * 60 * 1000;

  const delay = reminderTime - Date.now();

  if (delay <= 0) {
    return;
  }

  await taskQueue.add(
      'sendTaskReminder',
      {
        taskId: task.id,
        userId: task.userId,
      },
      {
        jobId,
        delay,
        attempts: 3,
        backoff: {
          type: 'exponential',
          delay: 5000,
        },
        removeOnComplete: true,
        removeOnFail: false,
      },
  );
};

const cancelTaskReminder = async (taskId) => {
  const jobId = `task-reminder-${taskId}`;
  const existingJob = await taskQueue.getJob(jobId);
  if (existingJob) {
    await existingJob.remove();
  }
};

export {scheduleTaskReminder, cancelTaskReminder};
