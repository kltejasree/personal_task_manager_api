import multer from 'multer';
import {fileTypeFromBuffer} from 'file-type';
import AppError from '../utils/appError.js';

const allowedMimeTypes = [
  'image/jpeg',
  'image/png',
  'application/pdf',
  'text/plain',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

const fileFilter = (req, file, callback) => {
  if (allowedMimeTypes.includes(file.mimetype)) {
    callback(null, true);
  } else {
    callback(new Error('Unsupported file type'), false);
  }
};

const storage = multer.memoryStorage();

const upload = multer({
  storage,
  limits: {
    fileSize: 5 * 1024 * 1024,
  },
  fileFilter,
});

const validateFileSignature = async (req, res, next) => {
  try {
    if (!req.file) {
      throw new AppError('File is required', 400);
    }

    const fileType = await fileTypeFromBuffer(req.file.buffer);

    const allowedTypes = [
      'image/jpeg',
      'image/png',
      'application/pdf',
    ];

    if (!fileType || !allowedTypes.includes(fileType.mime)) {
      throw new AppError('Invalid file content', 422);
    }

    if (fileType.mime !== req.file.mimetype) {
      throw new AppError('File content does not match MIME type', 415);
    }

    next();
  } catch (error) {
    next(error);
  }
};

export {upload, validateFileSignature};
