import {google} from 'googleapis';
import {googleAuthService} from './googleAuthService.js';
import AppError from '../../utils/appError.js';
import oauth2Client from '../../connections/googleOAuth.js';
import {Task, GoogleCalendarEvent} from '../../models/index.js';
const addTaskToGoogleCalendar = async (taskId, userId) => {
  const task = await Task.findOne({
    where: {
      id: taskId,
      userId: userId,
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
    throw new AppError('This task is already added to Google calender', 409);
  }

  const {accessToken} = await googleAuthService(userId);

  // Configure OAuth credentials
  oauth2Client.setCredentials({
    access_token: accessToken,
  });

  // Initialize Google Calendar API
  const calendar = google.calendar({
    version: 'v3',
    auth: oauth2Client,
  });

  // Prepare event start and end times
  const dueDate = new Date(task.dueDate);
  const startDate = dueDate.toISOString().split('T')[0];
  const nextDay = new Date(dueDate);
  nextDay.setUTCDate(nextDay.getUTCDate() + 1);
  const endDate = nextDay.toISOString().split('T')[0];

  // Prepare event details
  const event = {
    summary: task.title,
    description: task.description,
    start: {
      date: startDate,
    },
    end: {
      date: endDate,
    },
  };

  // Create event in Google Calendar
  const response = await calendar.events.insert({
    calendarId: 'primary',
    requestBody: event,
  });

  // ADD Event
  await GoogleCalendarEvent.create({
    userId,
    taskId,
    googleEventId: response.data.id,
  });

  // Return created event details
  return {
    eventId: response.data.id,
    title: response.data.summary,
    description: response.data.description,
    start: response.data.start,
    end: response.data.end,
    htmlLink: response.data.htmlLink,
  };
};

const deleteTaskFromGoogleCalendar = async (taskId, userId) => {
  const eventDetails = await GoogleCalendarEvent.findOne({
    where: {
      taskId,
      userId,
    },
  });
  if (!eventDetails) {
    throw new AppError('Google Calendar event not found', 404);
  }
  const googleEventId = eventDetails.googleEventId;
  const {accessToken} = await googleAuthService(userId);
  oauth2Client.setCredentials({
    access_token: accessToken,
  });
  const calendar = google.calendar({
    version: 'v3',
    auth: oauth2Client,
  });
  await calendar.events.delete({
    calendarId: 'primary',
    eventId: googleEventId,
  });
  await eventDetails.destroy();
};

const updateTaskInGoogleCalendar = async (taskId, userId, updatedTask) => {
  const isEventExists = await GoogleCalendarEvent.findOne({
    where: {
      userId,
      taskId,
    },
  });

  if (isEventExists) {
    const googleEventId = isEventExists.googleEventId;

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
    const startDateString = dueDate.toISOString().split('T')[0];
    const endDateString = endDate.toISOString().split('T')[0];

    await calendar.events.update({
      calendarId: 'primary',
      eventId: googleEventId,
      requestBody: {
        summary: updatedTask.title,
        description: updatedTask.description,
        start: {
          date: startDateString,
        },
        end: {
          date: endDateString,
        },
      },
    });
  }
};


export {addTaskToGoogleCalendar, deleteTaskFromGoogleCalendar,
  updateTaskInGoogleCalendar};
