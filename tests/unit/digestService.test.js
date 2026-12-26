import {jest} from '@jest/globals';
import {Op} from 'sequelize';
import {fileURLToPath} from 'node:url';

const mockUserFindAll = jest.fn();
const mockTaskFindAll = jest.fn();
const mockSendDailyDigestEmail = jest.fn();
const mockLoggerInfo = jest.fn();

// Resolve absolute paths from this test file.
const modelsPath = fileURLToPath(
    new URL('../../models/index.js', import.meta.url),
);

const emailServicePath = fileURLToPath(
    new URL('../../services/emailService.js', import.meta.url),
);

const loggerPath = fileURLToPath(
    new URL('../../utils/logger.js', import.meta.url),
);

const digestServicePath = fileURLToPath(
    new URL('../../services/digestService.js', import.meta.url),
);

// Mock dependencies using absolute paths.
jest.unstable_mockModule(modelsPath, () => ({
  User: {
    findAll: mockUserFindAll,
  },
  Task: {
    findAll: mockTaskFindAll,
  },
}));

jest.unstable_mockModule(emailServicePath, () => ({
  sendDailyDigestEmail: mockSendDailyDigestEmail,
}));

jest.unstable_mockModule(loggerPath, () => ({
  default: {
    info: mockLoggerInfo,
    error: jest.fn(),
  },
}));

const {default: generateDailyDigest} =
    await import(digestServicePath);

describe('Daily Digest Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();

    jest.useFakeTimers();

    jest.setSystemTime(
        new Date('2027-01-01T06:30:00.000Z'),
    );

    mockUserFindAll.mockResolvedValue([]);
    mockTaskFindAll.mockResolvedValue([]);
    mockSendDailyDigestEmail.mockResolvedValue(undefined);
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  test('should fetch only email-verified users', async () => {
    await generateDailyDigest();

    expect(mockUserFindAll).toHaveBeenCalledWith({
      where: {
        isEmailVerified: true,
      },
    });
  });

  test('should fetch pending tasks for each user', async () => {
    mockUserFindAll.mockResolvedValue([
      {
        id: 1,
        email: 'user@example.com',
        username: 'Teja',
      },
    ]);

    await generateDailyDigest();

    expect(mockTaskFindAll).toHaveBeenCalledWith({
      where: {
        userId: 1,
        status: 'pending',
        dueDate: {
          [Op.lt]: new Date('2027-01-01T18:30:00.000Z'),
        },
      },
    });
  });

  test(`should separate due-today, 
    overdue and high-priority tasks`, async () => {
    const user = {
      id: 1,
      email: 'user@example.com',
      username: 'Teja',
    };

    const dueTodayTask = {
      id: 1,
      dueDate: new Date('2027-01-01T01:00:00.000Z'),
      priority: 'medium',
    };

    const overdueTask = {
      id: 2,
      dueDate: new Date('2026-12-31T18:00:00.000Z'),
      priority: 'high',
    };

    const highPriorityTask = {
      id: 3,
      dueDate: new Date('2027-01-01T02:00:00.000Z'),
      priority: 'high',
    };

    mockUserFindAll.mockResolvedValue([user]);

    mockTaskFindAll.mockResolvedValue([
      dueTodayTask,
      overdueTask,
      highPriorityTask,
    ]);

    await generateDailyDigest();

    expect(mockSendDailyDigestEmail).toHaveBeenCalledWith(
        user.email,
        user.username,
        {
          dueToday: [
            dueTodayTask,
            highPriorityTask,
          ],
          overdue: [
            overdueTask,
          ],
          highPriority: [
            overdueTask,
            highPriorityTask,
          ],
        },
    );
  });

  test('should send digest emails to every verified user', async () => {
    mockUserFindAll.mockResolvedValue([
      {
        id: 1,
        email: 'user1@example.com',
        username: 'User1',
      },
      {
        id: 2,
        email: 'user2@example.com',
        username: 'User2',
      },
    ]);

    await generateDailyDigest();

    expect(mockTaskFindAll).toHaveBeenCalledTimes(2);
    expect(mockSendDailyDigestEmail).toHaveBeenCalledTimes(2);
  });

  test(`should send an empty digest
     when a user has no pending tasks`, async () => {
    const user = {
      id: 1,
      email: 'user@example.com',
      username: 'Teja',
    };

    mockUserFindAll.mockResolvedValue([user]);
    mockTaskFindAll.mockResolvedValue([]);

    await generateDailyDigest();

    expect(mockSendDailyDigestEmail).toHaveBeenCalledWith(
        user.email,
        user.username,
        {
          dueToday: [],
          overdue: [],
          highPriority: [],
        },
    );
  });

  test('should log digest details after sending email', async () => {
    mockUserFindAll.mockResolvedValue([
      {
        id: 1,
        email: 'user@example.com',
        username: 'Teja',
      },
    ]);

    await generateDailyDigest();

    expect(mockLoggerInfo).toHaveBeenCalledWith(
        'Daily digest prepared for user@example.com',
        {
          dueToday: 0,
          overdue: 0,
          highPriority: 0,
        },
    );
  });

  test('should not send emails when no verified users exist', async () => {
    mockUserFindAll.mockResolvedValue([]);

    await generateDailyDigest();

    expect(mockTaskFindAll).not.toHaveBeenCalled();
    expect(mockSendDailyDigestEmail).not.toHaveBeenCalled();
  });

  test('should throw an error when fetching users fails', async () => {
    mockUserFindAll.mockRejectedValue(
        new Error('Database error'),
    );

    await expect(generateDailyDigest()).rejects.toThrow(
        'Database error',
    );
  });

  test('should throw an error when fetching tasks fails', async () => {
    mockUserFindAll.mockResolvedValue([
      {
        id: 1,
        email: 'user@example.com',
        username: 'Teja',
      },
    ]);

    mockTaskFindAll.mockRejectedValue(
        new Error('Task query failed'),
    );

    await expect(generateDailyDigest()).rejects.toThrow(
        'Task query failed',
    );
  });

  test('should throw an error when sending digest email fails', async () => {
    mockUserFindAll.mockResolvedValue([
      {
        id: 1,
        email: 'user@example.com',
        username: 'Teja',
      },
    ]);

    mockSendDailyDigestEmail.mockRejectedValue(
        new Error('Email sending failed'),
    );

    await expect(generateDailyDigest()).rejects.toThrow(
        'Email sending failed',
    );
  });
});
