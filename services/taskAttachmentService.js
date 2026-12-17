import {checkTaskAccess} from './taskAccessService.js';
import AppError from '../utils/appError.js';
import crypto from 'crypto';

import {
  PutObjectCommand,
  DeleteObjectCommand,
  GetObjectCommand,
} from '@aws-sdk/client-s3';

import {minioClient} from '../connections/minio.js';
import config from '../config/index.js';
import {TaskAttachment} from '../models/taskAttachmentModel.js';

const uploadFile = async (taskId, userId, uploadedFile) => {
  const role = await checkTaskAccess(taskId, userId);

  if (!role) {
    throw new AppError('Task not found', 404);
  }

  if (role === 'viewer') {
    throw new AppError(`You don't have access to upload a file`, 403);
  }

  const uniqueFileName = crypto.randomUUID();
  const storageKey = `attachments/${uniqueFileName}`;

  await minioClient.send(
      new PutObjectCommand({
        Bucket: config.minio.bucket,
        Key: storageKey,
        Body: uploadedFile.buffer,
        ContentType: uploadedFile.mimetype,
      }),
  );

  try {
    const attachment = await TaskAttachment.create({
      taskId,
      uploadedBy: userId,
      originalName: uploadedFile.originalname,
      storageKey,
      mimeType: uploadedFile.mimetype,
      fileSize: uploadedFile.size,
    });

    return attachment;
  } catch (error) {
    await minioClient.send(
        new DeleteObjectCommand({
          Bucket: config.minio.bucket,
          Key: storageKey,
        }),
    );

    throw error;
  }
};

const getAllFileAttachments = async (taskId, userId) => {
  const role = await checkTaskAccess(taskId, userId);
  if (!role) {
    throw new AppError('Task not found', 404);
  }
  const allFileAttachments = await TaskAttachment.findAll({
    where: {
      taskId,
    },
  });
  return allFileAttachments;
};

const downloadTaskFile = async (taskId, userId, attachmentId) => {
  const role = await checkTaskAccess(taskId, userId);
  if (!role) {
    throw new AppError(`Task not found`, 404);
  }
  const attachment = await TaskAttachment.findOne({
    where: {
      taskId: taskId,
      id: attachmentId,
    },
  });
  if (!attachment) {
    throw new AppError('No attachments with this id', 404);
  }
  try {
    const fileAttachment = await minioClient.send(
        new GetObjectCommand({
          Bucket: config.minio.bucket,
          Key: attachment.storageKey,
        }),
    );
    return {
      attachment,
      fileStream: fileAttachment.Body,
    };
  } catch (error) {
    if (error.name === 'NoSuchKey') {
      await attachment.destroy();
      throw new AppError('Attachment file no longer exists', 404);
    }
    throw error;
  }
};

const deleteFileAttachment = async (taskId, userId, attachmentId) => {
  const role = await checkTaskAccess(taskId, userId);
  if (!role) {
    throw new AppError('Task not found', 404);
  }
  if (role === 'viewer') {
    throw new AppError(`You don't have access to delete the attachment`, 403);
  }

  const attachment = await TaskAttachment.findOne({
    where: {
      taskId,
      id: attachmentId,
    },
  });

  if (!attachment) {
    throw new AppError('Attachment not found', 404);
  }

  await minioClient.send(
      new DeleteObjectCommand({
        Bucket: config.minio.bucket,
        Key: attachment.storageKey,
      }),
  ),
  await attachment.destroy();
  return attachment;
};
export {uploadFile, getAllFileAttachments,
  downloadTaskFile, deleteFileAttachment};
