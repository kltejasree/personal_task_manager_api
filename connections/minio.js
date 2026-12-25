import {S3Client} from '@aws-sdk/client-s3';
import config from '../config/index.js';

const minioClient = new S3Client({
  endpoint: `${config.minio.useSSL ? 'https' : 'http'}://${config.minio.endpoint}:${config.minio.port}`,
  region: 'us-east-1',
  credentials: {
    accessKeyId: config.minio.accessKey,
    secretAccessKey: config.minio.secretKey,
  },
  forcePathStyle: true,
});

export {minioClient};
