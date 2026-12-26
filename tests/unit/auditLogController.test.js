import {jest} from '@jest/globals';
import {fileURLToPath} from 'node:url';

const mockFindAll = jest.fn();
const mockCheckTaskAccess = jest.fn();

const modelsPath = fileURLToPath(
    new URL('../../models/index.js', import.meta.url),
);
const accessServicePath = fileURLToPath(
    new URL('../../services/taskAccessService.js', import.meta.url),
);
const appErrorPath = fileURLToPath(
    new URL('../../utils/appError.js', import.meta.url),
);
const controllerPath = fileURLToPath(
    new URL('../../controllers/auditLogController.js', import.meta.url),
);

jest.unstable_mockModule(modelsPath, () => ({
  AuditLog: {findAll: mockFindAll},
  User: {},
}));

jest.unstable_mockModule(accessServicePath, () => ({
  checkTaskAccess: mockCheckTaskAccess,
}));

const {getAuditLogs, getTaskAuditLogs} = await import(controllerPath);

describe('Audit Log Controller', () => {
  let req;
  let res;

  beforeEach(() => {
    jest.clearAllMocks();

    req = {
      params: {},
      user: {id: 1},
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };

    next = jest.fn();
  });

  describe('getAuditLogs', () => {
    test('should return all audit logs successfully', async () => {
      const logs = [
        {id: 1, action: 'TASK_CREATED'},
        {id: 2, action: 'TASK_UPDATED'},
      ];

      mockFindAll.mockResolvedValue(logs);

      await getAuditLogs(req, res);

      expect(mockFindAll).toHaveBeenCalledWith({
        include: [
          {
            model: {},
            attributes: ['id', 'username', 'email'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Logs fetched successfully',
        count: 2,
        logs,
      });
    });

    test('should throw 404 when no audit logs exist', async () => {
      mockFindAll.mockResolvedValue([]);

      await expect(getAuditLogs(req, res))
          .rejects.toMatchObject({
            message: 'No audit logs found',
            statusCode: 404,
          });
    });

    test('should propagate database errors', async () => {
      mockFindAll.mockRejectedValue(new Error('Database error'));

      await expect(getAuditLogs(req, res))
          .rejects.toThrow('Database error');
    });
  });

  describe('getTaskAuditLogs', () => {
    beforeEach(() => {
      req.params.taskId = '10';
    });

    test('should return task audit logs when user has access', async () => {
      const logs = [
        {id: 1, taskId: 10, action: 'TASK_CREATED'},
      ];

      mockCheckTaskAccess.mockResolvedValue('owner');
      mockFindAll.mockResolvedValue(logs);

      await getTaskAuditLogs(req, res);

      expect(mockCheckTaskAccess).toHaveBeenCalledWith('10', 1);

      expect(mockFindAll).toHaveBeenCalledWith({
        where: {taskId: '10'},
        include: [
          {
            model: {},
            attributes: ['id', 'username', 'email'],
          },
        ],
        order: [['createdAt', 'DESC']],
      });

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith({
        message: 'Task audit logs fetched successfully',
        count: 1,
        logs,
      });
    });

    test('should reject user without task access', async () => {
      mockCheckTaskAccess.mockResolvedValue(null);

      await expect(getTaskAuditLogs(req, res))
          .rejects.toMatchObject({
            message: 'You do not have access to this task',
            statusCode: 403,
          });

      expect(mockFindAll).not.toHaveBeenCalled();
    });

    test('should throw 404 when task has no audit logs', async () => {
      mockCheckTaskAccess.mockResolvedValue('viewer');
      mockFindAll.mockResolvedValue([]);

      await expect(getTaskAuditLogs(req, res))
          .rejects.toMatchObject({
            message: 'No audit logs found',
            statusCode: 404,
          });
    });

    test('should propagate task access errors', async () => {
      mockCheckTaskAccess.mockRejectedValue(
          new Error('Access check failed'),
      );

      await expect(getTaskAuditLogs(req, res))
          .rejects.toThrow('Access check failed');
    });

    test('should propagate database errors', async () => {
      mockCheckTaskAccess.mockResolvedValue('owner');
      mockFindAll.mockRejectedValue(new Error('Database error'));

      await expect(getTaskAuditLogs(req, res))
          .rejects.toThrow('Database error');
    });
  });
});
