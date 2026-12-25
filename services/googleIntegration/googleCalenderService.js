import {google} from 'googleapis';
import {googleAuthService} from './googleAuthService.js';
import AppError from '../../utils/appError.js';
import oauth2Client from '../../connections/googleOAuth.js';
import {Task, GoogleCalendarEvent} from '../../models/index.js';
import createAuditLog from '../../services/auditLogService.js';
import logger from '../../utils/logger.js';

// Helper function to record synchronization failures
const logCalendarFailure = async (userId, taskId, operation, error) => {
  try {
    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_FAILED',
        {
          operation,
          error: error.message,
          errorCode: error.code || null,
        },
    );
  } catch (auditError) {
    logger.error(
        'Failed to create calendar failure audit log:',
        auditError,
    );
  }
};

// CREATE Google Calendar event
const addTaskToGoogleCalendar = async (taskId, userId) => {
  console.log('ADD TASK TO GOOGLE CALENDAR CALLED');

  const task = await Task.findOne({
    where: {
      id: taskId,
      userId,
    },
  });

  if (!task) {
    throw new AppError('Task or user not found', 404);
  }

  const existingUser = await GoogleCalendarEvent.findOne({
    where: {
      taskId,
      userId,
    },
  });

  if (existingUser) {
    return {
      message: 'Task is already added to Google Calendar',
      eventId: existingUser.googleEventId,
    };
  }

  try {
    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_ATTEMPTED',
        {
          operation: 'CREATE',
          taskTitle: task.title,
        },
    );

    const {accessToken} = await googleAuthService(userId);

    oauth2Client.setCredentials({
      access_token: accessToken,
    });

    const calendar = google.calendar({
      version: 'v3',
      auth: oauth2Client,
    });

    const dueDate = new Date(task.dueDate);
    const startDate = dueDate.toISOString().split('T')[0];

    const nextDay = new Date(dueDate);
    nextDay.setUTCDate(nextDay.getUTCDate() + 1);

    const endDate = nextDay.toISOString().split('T')[0];

    const event = {
      summary: task.title,
      description: task.description,
      start: {date: startDate},
      end: {date: endDate},
    };

    const response = await calendar.events.insert({
      calendarId: 'primary',
      requestBody: event,
    });

    await GoogleCalendarEvent.create({
      userId,
      taskId,
      googleEventId: response.data.id,
    });

    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_SUCCESS',
        {
          operation: 'CREATE',
          googleEventId: response.data.id,
        },
    );

    return {
      eventId: response.data.id,
      title: response.data.summary,
      description: response.data.description,
      start: response.data.start,
      end: response.data.end,
      htmlLink: response.data.htmlLink,
    };
  } catch (error) {
    await logCalendarFailure(userId, taskId, 'CREATE', error);
    throw error;
  }
};

// DELETE Google Calendar event
const deleteTaskFromGoogleCalendar = async (taskId, userId) => {
  const eventDetails = await GoogleCalendarEvent.findOne({
    where: {
      taskId,
      userId,
    },
  });

  if (!eventDetails) {
    return {
      message: 'No Google Calendar event found for this task',
    };
  }

  const googleEventId = eventDetails.googleEventId;

  try {
    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_ATTEMPTED',
        {
          operation: 'DELETE',
          googleEventId,
        },
    );

    const {accessToken} = await googleAuthService(userId);

    oauth2Client.setCredentials({
      access_token: accessToken,
    });

    const calendar = google.calendar({
      version: 'v3',
      auth: oauth2Client,
    });

    try {
      await calendar.events.delete({
        calendarId: 'primary',
        eventId: googleEventId,
      });
    } catch (error) {
      // Treat an already deleted Google event as successful cleanup.
      if (error.code !== 404 && error.response?.status !== 404) {
        throw error;
      }
    }

    await eventDetails.destroy();

    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_SUCCESS',
        {
          operation: 'DELETE',
          googleEventId,
        },
    );

    return {
      message: 'Google Calendar event deleted successfully',
    };
  } catch (error) {
    await logCalendarFailure(userId, taskId, 'DELETE', error);
    throw error;
  }
};

// UPDATE Google Calendar event
const updateTaskInGoogleCalendar = async (taskId, userId, updatedTask) => {
  const existingEvent = await GoogleCalendarEvent.findOne({
    where: {
      userId,
      taskId,
    },
  });

  if (!existingEvent) {
    return {
      message: 'Task is not connected to Google Calendar',
    };
  }

  try {
    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_ATTEMPTED',
        {
          operation: 'UPDATE',
          googleEventId: existingEvent.googleEventId,
          taskTitle: updatedTask.title,
        },
    );

    const {accessToken} = await googleAuthService(userId);

    oauth2Client.setCredentials({
      access_token: accessToken,
    });

    const calendar = google.calendar({
      version: 'v3',
      auth: oauth2Client,
    });

    const dueDate = new Date(updatedTask.dueDate);
    const endDate = new Date(dueDate);

    endDate.setUTCDate(endDate.getUTCDate() + 1);

    const event = {
      summary: updatedTask.title,
      description: updatedTask.description,
      start: {
        date: dueDate.toISOString().split('T')[0],
      },
      end: {
        date: endDate.toISOString().split('T')[0],
      },
    };

    let operation = 'UPDATE';
    let googleEventId = existingEvent.googleEventId;

    try {
      await calendar.events.update({
        calendarId: 'primary',
        eventId: googleEventId,
        requestBody: event,
      });
    } catch (error) {
      if (error.code !== 404 && error.response?.status !== 404) {
        throw error;
      }

      // Existing Google event was deleted externally.
      // Create a replacement event.
      const response = await calendar.events.insert({
        calendarId: 'primary',
        requestBody: event,
      });

      googleEventId = response.data.id;
      operation = 'RECREATE';

      await existingEvent.update({
        googleEventId,
      });
    }

    await createAuditLog(
        userId,
        taskId,
        'CALENDAR_SYNC_SUCCESS',
        {
          operation,
          googleEventId,
        },
    );

    return {
      message: operation === 'RECREATE' ?
        'Missing Google Calendar event recreated successfully' :
        'Google Calendar event updated successfully',
      eventId: googleEventId,
    };
  } catch (error) {
    await logCalendarFailure(userId, taskId, 'UPDATE', error);
    throw error;
  }
};

export {
  addTaskToGoogleCalendar,
  deleteTaskFromGoogleCalendar,
  updateTaskInGoogleCalendar,
};
