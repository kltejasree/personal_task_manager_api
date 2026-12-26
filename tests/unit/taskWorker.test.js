import {jest} from '@jest/globals';

// Capture the worker processor
let workerProcessor;

class MockWorker {
  constructor(queueName, processor) {
    workerProcessor = processor;
    this.close = jest.fn();
  }
}

// Mock BullMQ
jest.unstable_mockModule('bullmq', () => ({
  Worker: MockWorker,
}));

// Mock Redis connection
jest.unstable_mockModule(
    '../../connections/bullmqRedis.js',
    () => ({
      default: {},
    }),
);

// Mock database models
const mockTaskFindOne = jest.fn();
const mockUserFindOne = jest.fn();

jest.unstable_mockModule('../../models/index.js', () => ({
  Task: {
    findOne: mockTaskFindOne,
  },
  User: {
    findOne: mockUserFindOne,
  },
}));

// Mock email service
const mockSendTaskReminderEmail = jest.fn();

jest.unstable_mockModule(
    '../../services/emailService.js',
    () => ({
      sendTaskReminderEmail: mockSendTaskReminderEmail,
    }),
);

// Mock digest service
const mockGenerateDailyDigest = jest.fn();

jest.unstable_mockModule(
    '../../services/digestService.js',
    () => ({
      default: mockGenerateDailyDigest,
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

// Mock Google Calendar service
const mockAddTaskToGoogleCalendar = jest.fn();
const mockUpdateTaskInGoogleCalendar = jest.fn();
const mockDeleteTaskFromGoogleCalendar = jest.fn();

jest.unstable_mockModule(
    '../../services/googleIntegration/googleCalenderService.js',
    () => ({
      addTaskToGoogleCalendar: mockAddTaskToGoogleCalendar,
      updateTaskInGoogleCalendar: mockUpdateTaskInGoogleCalendar,
      deleteTaskFromGoogleCalendar: mockDeleteTaskFromGoogleCalendar,
    }),
);

// Import worker after mocks
await import('../../workers/taskWorker.js');

describe('Task Worker Unit Tests', () => {
  const taskId = 10;
  const userId = 20;

  const task = {
    id: taskId,
    userId,
    title: 'Complete project',
    status: 'pending',
    reminderSent: false,
    reminderMinutes: 10,
    dueDate: new Date('2026-12-30'),
    update: jest.fn(),
  };

  const user = {
    id: userId,
    email: 'test@example.com',
  };

  beforeEach(() => {
    jest.clearAllMocks();

    mockTaskFindOne.mockResolvedValue(task);
    mockUserFindOne.mockResolvedValue(user);

    mockSendTaskReminderEmail.mockResolvedValue({});
    mockGenerateDailyDigest.mockResolvedValue({});

    mockAddTaskToGoogleCalendar.mockResolvedValue({});
    mockUpdateTaskInGoogleCalendar.mockResolvedValue({});
    mockDeleteTaskFromGoogleCalendar.mockResolvedValue({});

    task.update.mockResolvedValue(task);
  });

  // TASK REMINDER TESTS

  describe('sendTaskReminder', () => {
    const job = {
      name: 'sendTaskReminder',
      data: {taskId, userId},
    };

    test('should send task reminder successfully', async () => {
      await workerProcessor(job);

      expect(mockTaskFindOne).toHaveBeenCalledWith({
        where: {id: taskId, userId},
      });

      expect(mockUserFindOne).toHaveBeenCalledWith({
        where: {id: userId},
      });

      expect(mockSendTaskReminderEmail).toHaveBeenCalledWith(
          user.email,
          task,
      );

      expect(task.update).toHaveBeenCalledWith({
        reminderSent: true,
      });
    });

    test('should skip reminder when task does not exist', async () => {
      mockTaskFindOne.mockResolvedValue(null);

      await workerProcessor(job);

      expect(mockSendTaskReminderEmail).not.toHaveBeenCalled();
    });

    test('should skip reminder when task is completed', async () => {
      mockTaskFindOne.mockResolvedValue({
        ...task,
        status: 'completed',
      });

      await workerProcessor(job);

      expect(mockSendTaskReminderEmail).not.toHaveBeenCalled();
    });

    test('should skip reminder when reminder was already sent', async () => {
      mockTaskFindOne.mockResolvedValue({
        ...task,
        reminderSent: true,
      });

      await workerProcessor(job);

      expect(mockSendTaskReminderEmail).not.toHaveBeenCalled();
    });

    test('should skip reminder when reminder minutes are missing', async () => {
      mockTaskFindOne.mockResolvedValue({
        ...task,
        reminderMinutes: null,
      });

      await workerProcessor(job);

      expect(mockSendTaskReminderEmail).not.toHaveBeenCalled();
    });

    test('should reject when user does not exist', async () => {
      mockUserFindOne.mockResolvedValue(null);

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('User not found');

      expect(mockSendTaskReminderEmail).not.toHaveBeenCalled();
    });

    test('should propagate email sending failure', async () => {
      mockSendTaskReminderEmail.mockRejectedValue(
          new Error('Email sending failed'),
      );

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('Email sending failed');

      expect(task.update).not.toHaveBeenCalled();
    });
  });

  // DAILY DIGEST TESTS

  describe('sendDailyTaskDigest', () => {
    const job = {
      name: 'sendDailyTaskDigest',
      data: {},
      id: 'digest-job-1',
      attemptsMade: 0,
    };

    test('should generate daily digest successfully', async () => {
      await workerProcessor(job);

      expect(mockGenerateDailyDigest).toHaveBeenCalledTimes(1);
    });

    test('should propagate daily digest failure', async () => {
      mockGenerateDailyDigest.mockRejectedValue(
          new Error('Digest generation failed'),
      );

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('Digest generation failed');
    });
  });

  // GOOGLE CALENDAR CREATE TESTS

  describe('addTaskToGoogleCalendar', () => {
    test('should process Google Calendar create job', async () => {
      const job = {
        name: 'addTaskToGoogleCalendar',
        data: {taskId, userId},
      };

      await workerProcessor(job);

      expect(mockAddTaskToGoogleCalendar).toHaveBeenCalledWith(
          taskId,
          userId,
      );
    });

    test('should propagate Google Calendar create failure', async () => {
      mockAddTaskToGoogleCalendar.mockRejectedValue(
          new Error('Calendar creation failed'),
      );

      const job = {
        name: 'addTaskToGoogleCalendar',
        data: {taskId, userId},
      };

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('Calendar creation failed');
    });
  });

  // GOOGLE CALENDAR UPDATE TESTS

  describe('updateTaskInGoogleCalendar', () => {
    test('should fetch task and process calendar update', async () => {
      const job = {
        name: 'updateTaskInGoogleCalendar',
        data: {taskId, userId},
      };

      await workerProcessor(job);

      expect(mockTaskFindOne).toHaveBeenCalledWith({
        where: {id: taskId, userId},
      });

      expect(mockUpdateTaskInGoogleCalendar).toHaveBeenCalledWith(
          taskId,
          userId,
          task,
      );
    });

    test('should skip update when task does not exist', async () => {
      mockTaskFindOne.mockResolvedValue(null);

      const job = {
        name: 'updateTaskInGoogleCalendar',
        data: {taskId, userId},
      };

      await workerProcessor(job);

      expect(
          mockUpdateTaskInGoogleCalendar,
      ).not.toHaveBeenCalled();
    });

    test('should propagate Google Calendar update failure', async () => {
      mockUpdateTaskInGoogleCalendar.mockRejectedValue(
          new Error('Calendar update failed'),
      );

      const job = {
        name: 'updateTaskInGoogleCalendar',
        data: {taskId, userId},
      };

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('Calendar update failed');
    });
  });

  // GOOGLE CALENDAR DELETE TESTS

  describe('deleteTaskFromGoogleCalendar', () => {
    test('should process Google Calendar delete job', async () => {
      const job = {
        name: 'deleteTaskFromGoogleCalendar',
        data: {taskId, userId},
      };

      await workerProcessor(job);

      expect(mockDeleteTaskFromGoogleCalendar).toHaveBeenCalledWith(
          taskId,
          userId,
      );
    });

    test('should propagate Google Calendar delete failure', async () => {
      mockDeleteTaskFromGoogleCalendar.mockRejectedValue(
          new Error('Calendar deletion failed'),
      );

      const job = {
        name: 'deleteTaskFromGoogleCalendar',
        data: {taskId, userId},
      };

      await expect(
          workerProcessor(job),
      ).rejects.toThrow('Calendar deletion failed');
    });
  });
});
