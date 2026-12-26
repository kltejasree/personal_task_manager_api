import {jest} from '@jest/globals';

// Mock Google Calendar API
const mockInsert = jest.fn();
const mockUpdate = jest.fn();
const mockDelete = jest.fn();

jest.unstable_mockModule('googleapis', () => ({
  google: {
    calendar: jest.fn(() => ({
      events: {
        insert: mockInsert,
        update: mockUpdate,
        delete: mockDelete,
      },
    })),
  },
}));

// Mock Google authentication
const mockGoogleAuthService = jest.fn();
jest.unstable_mockModule(
    '../../services/googleIntegration/googleAuthService.js',
    () => ({
      googleAuthService: mockGoogleAuthService,
    }),
);

// Mock OAuth client
const mockSetCredentials = jest.fn();

jest.unstable_mockModule(
    '../../connections/googleOAuth.js',
    () => ({
      default: {
        setCredentials: mockSetCredentials,
      },
    }),
);

// Mock database models
const mockTaskFindOne = jest.fn();
const mockEventFindOne = jest.fn();
const mockEventCreate = jest.fn();

jest.unstable_mockModule('../../models/index.js', () => ({
  Task: {
    findOne: mockTaskFindOne,
  },
  GoogleCalendarEvent: {
    findOne: mockEventFindOne,
    create: mockEventCreate,
  },
}));

// Mock audit logging
const mockCreateAuditLog = jest.fn();

jest.unstable_mockModule(
    '../../services/auditLogService.js',
    () => ({
      default: mockCreateAuditLog,
    }),
);

// Mock logger
jest.unstable_mockModule('../../utils/logger.js', () => ({
  default: {
    info: jest.fn(),
    error: jest.fn(),
    warn: jest.fn(),
  },
}));

// Import service after registering mocks
const {
  addTaskToGoogleCalendar,
  updateTaskInGoogleCalendar,
  deleteTaskFromGoogleCalendar,
} = await import(
    '../../services/googleIntegration/googleCalenderService.js'
);

describe('Google Calendar Service Unit Tests', () => {
  const taskId = 10;
  const userId = 20;

  const task = {
    id: taskId,
    userId,
    title: 'Complete project',
    description: 'Finish API project',
    dueDate: new Date('2026-12-30T00:00:00.000Z'),
  };

  const existingEvent = {
    googleEventId: 'google-event-123',
    update: jest.fn(),
    destroy: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockGoogleAuthService.mockResolvedValue({
      accessToken: 'test-access-token',
    });

    mockCreateAuditLog.mockResolvedValue({});

    mockTaskFindOne.mockResolvedValue(task);

    mockEventFindOne.mockResolvedValue(null);

    mockEventCreate.mockResolvedValue({});

    mockInsert.mockResolvedValue({
      data: {
        id: 'google-event-123',
        summary: task.title,
        description: task.description,
        start: {date: '2026-12-30'},
        end: {date: '2026-12-31'},
        htmlLink: 'https://calendar.google.com/event',
      },
    });

    mockUpdate.mockResolvedValue({});
    mockDelete.mockResolvedValue({});

    existingEvent.update.mockResolvedValue(existingEvent);
    existingEvent.destroy.mockResolvedValue({});
  });

  // CREATE TESTS

  describe('addTaskToGoogleCalendar', () => {
    test('should create Google Calendar event successfully', async () => {
      const result = await addTaskToGoogleCalendar(taskId, userId);

      expect(result.eventId).toBe('google-event-123');
      expect(result.title).toBe(task.title);

      expect(mockGoogleAuthService).toHaveBeenCalledWith(userId);

      expect(mockSetCredentials).toHaveBeenCalledWith({
        access_token: 'test-access-token',
      });

      expect(mockInsert).toHaveBeenCalledWith(
          expect.objectContaining({
            calendarId: 'primary',
            requestBody: expect.objectContaining({
              summary: task.title,
              description: task.description,
              start: {date: '2026-12-30'},
              end: {date: '2026-12-31'},
            }),
          }),
      );

      expect(mockEventCreate).toHaveBeenCalledWith({
        userId,
        taskId,
        googleEventId: 'google-event-123',
      });
    });

    test('should reject when task does not exist', async () => {
      mockTaskFindOne.mockResolvedValue(null);

      await expect(
          addTaskToGoogleCalendar(taskId, userId),
      ).rejects.toMatchObject({
        statusCode: 404,
      });

      expect(mockInsert).not.toHaveBeenCalled();
    });

    test('should not create duplicate Google Calendar event', async () => {
      mockEventFindOne.mockResolvedValue({
        googleEventId: 'existing-event-123',
      });

      const result = await addTaskToGoogleCalendar(taskId, userId);

      expect(result.message).toBe(
          'Task is already added to Google Calendar',
      );

      expect(result.eventId).toBe('existing-event-123');

      expect(mockInsert).not.toHaveBeenCalled();
      expect(mockEventCreate).not.toHaveBeenCalled();
    });

    test('should log failure when Google Calendar creation fails', async () => {
      mockInsert.mockRejectedValue(
          new Error('Google API failure'),
      );

      await expect(
          addTaskToGoogleCalendar(taskId, userId),
      ).rejects.toThrow('Google API failure');

      expect(mockCreateAuditLog).toHaveBeenCalledWith(
          userId,
          taskId,
          'CALENDAR_SYNC_FAILED',
          expect.objectContaining({
            operation: 'CREATE',
            error: 'Google API failure',
          }),
      );
    });

    test('should handle Google authentication failure', async () => {
      mockGoogleAuthService.mockRejectedValue(
          new Error('Authentication failed'),
      );

      await expect(
          addTaskToGoogleCalendar(taskId, userId),
      ).rejects.toThrow('Authentication failed');

      expect(mockInsert).not.toHaveBeenCalled();
    });
  });

  // UPDATE TESTS

  describe('updateTaskInGoogleCalendar', () => {
    test('should update Google Calendar event successfully', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      const result = await updateTaskInGoogleCalendar(
          taskId,
          userId,
          task,
      );

      expect(result.message).toBe(
          'Google Calendar event updated successfully',
      );

      expect(result.eventId).toBe('google-event-123');

      expect(mockUpdate).toHaveBeenCalledWith(
          expect.objectContaining({
            calendarId: 'primary',
            eventId: 'google-event-123',
            requestBody: expect.objectContaining({
              summary: task.title,
              description: task.description,
            }),
          }),
      );
    });

    test('should return message when event does not exist', async () => {
      mockEventFindOne.mockResolvedValue(null);

      const result = await updateTaskInGoogleCalendar(
          taskId,
          userId,
          task,
      );

      expect(result.message).toBe(
          'Task is not connected to Google Calendar',
      );

      expect(mockUpdate).not.toHaveBeenCalled();
    });

    test(`should recreate event when 
      Google event was deleted externally`, async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockUpdate.mockRejectedValue({
        code: 404,
        message: 'Event not found',
      });

      const result = await updateTaskInGoogleCalendar(
          taskId,
          userId,
          task,
      );

      expect(mockInsert).toHaveBeenCalled();

      expect(existingEvent.update).toHaveBeenCalledWith({
        googleEventId: 'google-event-123',
      });

      expect(result.message).toBe(
          'Missing Google Calendar event recreated successfully',
      );
    });

    test('should log failure when Google event update fails', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockUpdate.mockRejectedValue(
          new Error('Google update failed'),
      );

      await expect(
          updateTaskInGoogleCalendar(taskId, userId, task),
      ).rejects.toThrow('Google update failed');

      expect(mockCreateAuditLog).toHaveBeenCalledWith(
          userId,
          taskId,
          'CALENDAR_SYNC_FAILED',
          expect.objectContaining({
            operation: 'UPDATE',
            error: 'Google update failed',
          }),
      );
    });

    test('should handle authentication failure during update', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockGoogleAuthService.mockRejectedValue(
          new Error('Authentication failed'),
      );

      await expect(
          updateTaskInGoogleCalendar(taskId, userId, task),
      ).rejects.toThrow('Authentication failed');

      expect(mockUpdate).not.toHaveBeenCalled();
    });
  });

  // DELETE TESTS

  describe('deleteTaskFromGoogleCalendar', () => {
    test('should delete Google Calendar event successfully', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      const result = await deleteTaskFromGoogleCalendar(
          taskId,
          userId,
      );

      expect(result.message).toBe(
          'Google Calendar event deleted successfully',
      );

      expect(mockDelete).toHaveBeenCalledWith({
        calendarId: 'primary',
        eventId: 'google-event-123',
      });

      expect(existingEvent.destroy).toHaveBeenCalled();
    });

    test('should return message when event does not exist', async () => {
      mockEventFindOne.mockResolvedValue(null);

      const result = await deleteTaskFromGoogleCalendar(
          taskId,
          userId,
      );

      expect(result.message).toBe(
          'No Google Calendar event found for this task',
      );

      expect(mockDelete).not.toHaveBeenCalled();
    });

    test(`should clean database record when
       Google event is already deleted`, async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockDelete.mockRejectedValue({
        code: 404,
        message: 'Event not found',
      });

      const result = await deleteTaskFromGoogleCalendar(
          taskId,
          userId,
      );

      expect(result.message).toBe(
          'Google Calendar event deleted successfully',
      );

      expect(existingEvent.destroy).toHaveBeenCalled();
    });

    test('should log failure when Google event deletion fails', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockDelete.mockRejectedValue(
          new Error('Google delete failed'),
      );

      await expect(
          deleteTaskFromGoogleCalendar(taskId, userId),
      ).rejects.toThrow('Google delete failed');

      expect(mockCreateAuditLog).toHaveBeenCalledWith(
          userId,
          taskId,
          'CALENDAR_SYNC_FAILED',
          expect.objectContaining({
            operation: 'DELETE',
            error: 'Google delete failed',
          }),
      );
    });

    test('should handle authentication failure during deletion', async () => {
      mockEventFindOne.mockResolvedValue(existingEvent);

      mockGoogleAuthService.mockRejectedValue(
          new Error('Authentication failed'),
      );

      await expect(
          deleteTaskFromGoogleCalendar(taskId, userId),
      ).rejects.toThrow('Authentication failed');

      expect(mockDelete).not.toHaveBeenCalled();
    });
  });
});
