import {jest} from '@jest/globals';
import {fileURLToPath} from 'node:url';

const mockAuditLogCreate = jest.fn();

const modelsPath = fileURLToPath(
    new URL('../../models/index.js', import.meta.url),
);
const servicePath = fileURLToPath(
    new URL('../../services/auditLogService.js', import.meta.url),
);

jest.unstable_mockModule(modelsPath, () => ({
  AuditLog: {
    create: mockAuditLogCreate,
  },
}));

const {default: createAuditLog} = await import(servicePath);

describe('Audit Log Service', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createAuditLog', () => {
    test('should create an audit log with all details', async () => {
      const logData = {
        userId: 1,
        taskId: 10,
        action: 'TASK_CREATED',
        details: {title: 'Complete project'},
      };

      mockAuditLogCreate.mockResolvedValue(logData);

      const result = await createAuditLog(
          1,
          10,
          'TASK_CREATED',
          {title: 'Complete project'},
      );

      expect(mockAuditLogCreate).toHaveBeenCalledWith(
          logData,
          {transaction: undefined},
      );

      expect(result).toEqual(logData);
    });

    test('should create an audit log with null details by default',
        async () => {
          const logData = {
            userId: 1,
            taskId: 10,
            action: 'TASK_DELETED',
            details: null,
          };

          mockAuditLogCreate.mockResolvedValue(logData);

          const result = await createAuditLog(
              1,
              10,
              'TASK_DELETED',
          );

          expect(mockAuditLogCreate).toHaveBeenCalledWith(
              logData,
              {transaction: undefined},
          );

          expect(result).toEqual(logData);
        });

    test('should pass the transaction when provided', async () => {
      const transaction = {id: 'test-transaction'};

      mockAuditLogCreate.mockResolvedValue({id: 1});

      await createAuditLog(
          1,
          10,
          'TASK_UPDATED',
          {title: 'Updated task'},
          transaction,
      );

      expect(mockAuditLogCreate).toHaveBeenCalledWith(
          {
            userId: 1,
            taskId: 10,
            action: 'TASK_UPDATED',
            details: {title: 'Updated task'},
          },
          {transaction},
      );
    });

    test('should propagate errors when audit log creation fails',
        async () => {
          const error = new Error('Database error');

          mockAuditLogCreate.mockRejectedValue(error);

          await expect(
              createAuditLog(1, 10, 'TASK_CREATED'),
          ).rejects.toThrow('Database error');
        });
  });
});
