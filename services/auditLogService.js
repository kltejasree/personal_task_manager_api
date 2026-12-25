import {AuditLog} from '../models/index.js';
const createAuditLog = async (userId, taskId,
    action, details = null, transaction) => {
  return await AuditLog.create({
    userId,
    taskId,
    action,
    details,
  },
  {transaction},
  );
};
export default createAuditLog;
