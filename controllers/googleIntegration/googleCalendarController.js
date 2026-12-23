import {
  enqueueCalendarCreate,
  enqueueCalendarDelete,
} from '../../queues/googleCalendarJobs.js';

const addTaskToGoogleCalendarController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    await enqueueCalendarCreate(taskId, userId);
    return res.status(202).json({
      message: 'Google Calendar event creation has been queued',
    });
  } catch (error) {
    next(error);
  }
};

const deleteTaskFromGoogleCalendarController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    await enqueueCalendarDelete(taskId, userId);
    return res.status(202).json({
      message: 'Google Calendar event deletion has been queued',
    });
  } catch (error) {
    next(error);
  }
};

export {addTaskToGoogleCalendarController,
  deleteTaskFromGoogleCalendarController};

