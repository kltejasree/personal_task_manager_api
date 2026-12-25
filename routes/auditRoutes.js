import express from 'express';
const router = express.Router();

import {
  getAuditLogs,
  getTaskAuditLogs,
} from '../controllers/auditLogController.js';

import {authMiddleware} from '../middleware/authMiddleware.js';
import {adminMiddleware} from '../middleware/adminMiddleware.js';

// Get all audit logs (Admin only)
const getAllAuditLogsRoute = router.get(
    '/audit-logs',
    authMiddleware,
    adminMiddleware,
    getAuditLogs,
);

// Get audit logs for a particular task
const getTaskAuditLogsRoute = router.get(
    '/:taskId/audit-logs',
    authMiddleware,
    getTaskAuditLogs,
);

export {getAllAuditLogsRoute, getTaskAuditLogsRoute};
