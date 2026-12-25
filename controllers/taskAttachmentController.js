import {uploadFile, getAllFileAttachments, downloadTaskFile,
  deleteFileAttachment} from
  '../services/taskAttachmentService.js';
import AppError from '../utils/appError.js';

const uploadFileController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    const uploadedFile = req.file;
    if (!uploadedFile) {
      throw new AppError('Please select a file to upload', 400);
    }
    const attachment = await uploadFile(taskId, userId, uploadedFile);
    return res.status(201).json({
      message: 'File uploaded Successfully',
      data: attachment,
    });
  } catch (error) {
    next(error);
  }
};

const getAllFileAttachmentsController = async (req, res, next) => {
  try {
    const {taskId} = req.params;
    const userId = req.user.id;
    const allFiles = await getAllFileAttachments(taskId, userId);
    return res.status(200).json({
      message: 'Successfully fetched all the attachments',
      allFiles,
    });
  } catch (error) {
    next(error);
  }
};

const downloadTaskFileController = async (req, res, next) => {
  try {
    const {taskId, attachmentId} = req.params;
    const userId = req.user.id;
    // Get the attachment details and file from minIO
    const result = await downloadTaskFile(taskId, userId, attachmentId);

    // Set the file type
    res.setHeader('Content-Type', result.attachment.mimeType);

    // Set the original filename for downloading
    res.setHeader(
        'Content-Disposition',
        `attachment; filename="${result.attachment.originalName}"`,
    );

    // send the file to the user
    result.fileStream.pipe(res);
  } catch (error) {
    next(error);
  }
};

const deleteFileAttachmentController = async (req, res, next) => {
  try {
    const {taskId, attachmentId} = req.params;
    const userId = req.user.id;
    const deletedFile = await deleteFileAttachment(taskId,
        userId, attachmentId);
    return res.status(200).json({
      message: 'Attachment deleted Successfully',
      deletedFile,
    });
  } catch (error) {
    next(error);
  }
};

export {uploadFileController, getAllFileAttachmentsController,
  downloadTaskFileController, deleteFileAttachmentController};
