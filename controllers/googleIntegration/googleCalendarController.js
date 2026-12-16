import {addTaskToGoogleCalendar, deleteTaskFromGoogleCalendar}
  from '../../services/googleIntegration/googleCalenderService.js';

const addTaskToGoogleCalendarController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    const calendarEventDetails = await addTaskToGoogleCalendar(taskId, userId);
    return res.status(201).json({
      message: 'Event created Successfully',
      details: {
        title: calendarEventDetails.title,
        description: calendarEventDetails.description,
      },
    });
  } catch (error) {
    next(error);
  }
};

const deleteTaskFromGoogleCalendarController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    await deleteTaskFromGoogleCalendar(taskId, userId);
    return res.status(200).json({
      message: 'Event Deleted Successfully',
    });
  } catch (error) {
    next(error);
  }
};

export {addTaskToGoogleCalendarController,
  deleteTaskFromGoogleCalendarController};

