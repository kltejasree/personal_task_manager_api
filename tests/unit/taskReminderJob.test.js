import {jest} from '@jest/globals';

// Mock task queue
const mockGetJob = jest.fn();
const mockAdd = jest.fn();
const mockRemove = jest.fn();

jest.unstable_mockModule('../../queues/taskQueue.js', () => ({
  default: {
    getJob: mockGetJob,
    add: mockAdd,
  },
}));

// Import after registering mocks
const {
  scheduleTaskReminder,
  cancelTaskReminder,
} = await import('../../queues/taskReminderJob.js');

describe('Task Reminder Job Unit Tests', () => {
  const task = {
    id: 10,
    userId: 20,
    status: 'pending',
    dueDate: new Date('2027-01-02T12:00:00.000Z'),
    reminderMinutes: 10,
  };

  beforeEach(() => {
    jest.useFakeTimers();
    jest.setSystemTime(new Date('2027-01-01T12:00:00.000Z'));

    jest.clearAllMocks();

    mockGetJob.mockResolvedValue(null);
    mockAdd.mockResolvedValue({});
    mockRemove.mockResolvedValue({});
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  // SCHEDULE REMINDER TESTS

  describe('scheduleTaskReminder', () => {
    test('should schedule a reminder successfully', async () => {
      await scheduleTaskReminder(task);

      expect(mockGetJob).toHaveBeenCalledWith(
          'task-reminder-10',
      );

      expect(mockAdd).toHaveBeenCalledWith(
          'sendTaskReminder',
          {
            taskId: 10,
            userId: 20,
          },
          expect.objectContaining({
            jobId: 'task-reminder-10',
            delay: 23 * 60 * 60 * 1000 + 50 * 60 * 1000,
            attempts: 3,
            backoff: {
              type: 'exponential',
              delay: 5000,
            },
            removeOnComplete: true,
            removeOnFail: false,
          }),
      );
    });

    test('should schedule a 10-minute reminder correctly', async () => {
      const reminderTask = {
        ...task,
        reminderMinutes: 10,
      };

      await scheduleTaskReminder(reminderTask);

      const options = mockAdd.mock.calls[0][2];

      expect(options.delay).toBe(
          23 * 60 * 60 * 1000 + 50 * 60 * 1000,
      );
    });

    test('should schedule a 1-hour reminder correctly', async () => {
      const reminderTask = {
        ...task,
        reminderMinutes: 60,
      };

      await scheduleTaskReminder(reminderTask);

      const options = mockAdd.mock.calls[0][2];

      expect(options.delay).toBe(
          23 * 60 * 60 * 1000,
      );
    });

    test('should schedule a 1-day reminder correctly', async () => {
      const reminderTask = {
        ...task,
        dueDate: new Date('2027-01-03T12:00:00.000Z'),
        reminderMinutes: 1440,
      };

      await scheduleTaskReminder(reminderTask);

      const options = mockAdd.mock.calls[0][2];

      expect(options.delay).toBe(
          24 * 60 * 60 * 1000,
      );
    });

    test(`should remove existing reminder before
         scheduling a new one`, async () => {
      mockGetJob.mockResolvedValue({
        remove: mockRemove,
      });

      await scheduleTaskReminder(task);

      expect(mockGetJob).toHaveBeenCalledWith(
          'task-reminder-10',
      );

      expect(mockRemove).toHaveBeenCalledTimes(1);
      expect(mockAdd).toHaveBeenCalledTimes(1);
    });

    test('should not schedule reminder for completed task', async () => {
      await scheduleTaskReminder({
        ...task,
        status: 'completed',
      });

      expect(mockAdd).not.toHaveBeenCalled();
    });

    test('should not schedule reminder without due date', async () => {
      await scheduleTaskReminder({
        ...task,
        dueDate: null,
      });

      expect(mockAdd).not.toHaveBeenCalled();
    });

    test(`should not schedule reminder when
         reminder minutes are null`, async () => {
      await scheduleTaskReminder({
        ...task,
        reminderMinutes: null,
      });

      expect(mockAdd).not.toHaveBeenCalled();
    });

    test(`should not schedule reminder
         when reminder time has passed`, async () => {
      await scheduleTaskReminder({
        ...task,
        dueDate: new Date('2027-01-01T12:05:00.000Z'),
        reminderMinutes: 10,
      });

      expect(mockAdd).not.toHaveBeenCalled();
    });

    test(`should remove old reminder even 
        when new task is completed`, async () => {
      mockGetJob.mockResolvedValue({
        remove: mockRemove,
      });

      await scheduleTaskReminder({
        ...task,
        status: 'completed',
      });

      expect(mockRemove).toHaveBeenCalledTimes(1);
      expect(mockAdd).not.toHaveBeenCalled();
    });
  });

  // CANCEL REMINDER TESTS

  describe('cancelTaskReminder', () => {
    test('should cancel existing reminder successfully', async () => {
      mockGetJob.mockResolvedValue({
        remove: mockRemove,
      });

      await cancelTaskReminder(10);

      expect(mockGetJob).toHaveBeenCalledWith(
          'task-reminder-10',
      );

      expect(mockRemove).toHaveBeenCalledTimes(1);
    });

    test('should not fail when reminder does not exist', async () => {
      mockGetJob.mockResolvedValue(null);

      await expect(
          cancelTaskReminder(10),
      ).resolves.toBeUndefined();

      expect(mockRemove).not.toHaveBeenCalled();
    });

    test('should propagate queue removal failure', async () => {
      mockGetJob.mockResolvedValue({
        remove: mockRemove,
      });

      mockRemove.mockRejectedValue(
          new Error('Queue removal failed'),
      );

      await expect(
          cancelTaskReminder(10),
      ).rejects.toThrow('Queue removal failed');
    });
  });
});
