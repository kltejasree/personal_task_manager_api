import {HeadBucketCommand} from '@aws-sdk/client-s3';
import {minioClient} from '../config/minio.js';
import config from '../config/index.js';

const testMinioConnection = async () => {
  try {
    await minioClient.send(
        new HeadBucketCommand({
          Bucket: config.minio.bucket,
        }),
    );

    console.log('MinIO connection successful!');
    console.log('Bucket exists:', config.minio.bucket);
  } catch (error) {
    console.error('MinIO connection failed:', error.message);
  }
};

testMinioConnection();
