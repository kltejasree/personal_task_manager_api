import {AuditLog, User} from '../models/index.js';
import AppError from '../utils/appError.js';
import {checkTaskAccess} from '../services/taskAccessService.js';

const getAuditLogs = async (req, res) => {
  const logs = await AuditLog.findAll({
    include: [
      {
        model: User,
        attributes: ['id', 'username', 'email'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  if (logs.length === 0) {
    throw new AppError('No audit logs found', 404);
  }

  return res.status(200).json({
    message: 'Logs fetched successfully',
    count: logs.length,
    logs,
  });
};

const getTaskAuditLogs = async (req, res) => {
  const {taskId} = req.params;
  const userId = req.user.id;

  const role = await checkTaskAccess(taskId, userId);

  if (!role) {
    throw new AppError('You do not have access to this task', 403);
  }

  const logs = await AuditLog.findAll({
    where: {
      taskId,
    },
    include: [
      {
        model: User,
        attributes: ['id', 'username', 'email'],
      },
    ],
    order: [['createdAt', 'DESC']],
  });

  if (logs.length === 0) {
    throw new AppError('No audit logs found', 404);
  }

  return res.status(200).json({
    message: 'Task audit logs fetched successfully',
    count: logs.length,
    logs,
  });
};

export {getAuditLogs, getTaskAuditLogs};
