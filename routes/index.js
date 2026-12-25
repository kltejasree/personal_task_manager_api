import {Router} from 'express';
import {registerRoute, validateOtpRoute} from './registerRoutes.js';
import {loginRoute} from './loginRoutes.js';
import {
  createTaskRoute,
  getTasksRoute,
  getTaskByIdRoute,
  updateTaskRoute,
  deleteTaskRoute,

} from './taskRoutes.js';
import {addCollaboratorRoute,
  removeCollaboratorRoute,
  getAllCollaboratorsRoute,
} from './taskCollaboratorRoutes.js';

import {googleAuthRoute,
  googleCallbackRoute,
  testAuth,
  disconnectGoogleCalendarRoute,
} from './googleIntegration/googleAuthRoutes.js';

import {addTaskToGoogleCalendarRoute,
  deleteTaskFromGoogleCalendarRoute} from
  './googleIntegration/googleCalendarRoute.js';

import {uploadFileRoute,
  getAllAttachmentsRoute,
  downloadTaskFileRoute,
  deleteFileAttachmentRoute,
} from './taskAttachmentRoutes.js';

import {getAllAuditLogsRoute, getTaskAuditLogsRoute}
  from './auditRoutes.js';

const router = Router();
// Authentication routes

router.use('/auth', registerRoute);
router.use('/auth', validateOtpRoute);
router.use('/auth', loginRoute);
router.use('/auth', googleAuthRoute);
router.use('/auth', googleCallbackRoute);
router.use('/auth', testAuth);
router.use('/auth', disconnectGoogleCalendarRoute);

// Task routes

router.use('/', createTaskRoute);
router.use('/', getTasksRoute);
router.use('/', getTaskByIdRoute);
router.use('/', updateTaskRoute);
router.use('/', deleteTaskRoute);


// collaborator Routes

router.use('/tasks', addCollaboratorRoute);
router.use('/tasks', removeCollaboratorRoute);
router.use('/tasks', getAllCollaboratorsRoute);

// google-calendar routes
router.use('/google-calendar', addTaskToGoogleCalendarRoute);
router.use('/google-calendar', deleteTaskFromGoogleCalendarRoute);

// task attachments Routes
router.use('/', uploadFileRoute);
router.use('/', getAllAttachmentsRoute);
router.use('/', downloadTaskFileRoute);
router.use('/', deleteFileAttachmentRoute);

// Audit logs Routes

router.use('/', getAllAuditLogsRoute);
router.use('/tasks', getTaskAuditLogsRoute);

export default router;


