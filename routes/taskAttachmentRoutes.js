import express from 'express';
import {uploadFileController, getAllFileAttachmentsController,
  downloadTaskFileController, deleteFileAttachmentController} from
  '../controllers/taskAttachmentController.js';
import {authMiddleware} from '../middleware/authMiddleware.js';
import {upload, validateFileSignature} from '../middleware/uploadMiddleware.js';

const router = express.Router();

const uploadFileRoute = router.post(
    '/tasks/:taskId/attachments',
    authMiddleware,
    upload.single('file'),
    validateFileSignature,
    uploadFileController,
);

const getAllAttachmentsRoute = router.get('/tasks/:taskId/attachments',
    authMiddleware, getAllFileAttachmentsController);

const downloadTaskFileRoute = router.get(
    '/tasks/:taskId/attachments/:attachmentId/download',
    authMiddleware, downloadTaskFileController);

const deleteFileAttachmentRoute = router.delete(
    '/tasks/:taskId/attachments/:attachmentId',
    authMiddleware, deleteFileAttachmentController);

export {uploadFileRoute, getAllAttachmentsRoute,
  downloadTaskFileRoute, deleteFileAttachmentRoute};
