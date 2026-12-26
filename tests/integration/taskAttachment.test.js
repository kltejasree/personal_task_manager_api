import {jest} from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {randomUUID} from 'crypto';
import {Readable} from 'stream';

// Mock Redis
jest.unstable_mockModule('../../connections/redis.js', () => ({
  redisClient: {
    get: jest.fn(),
    set: jest.fn(),
  },
}));

// Mock rate limiter
jest.unstable_mockModule('../../middleware/rateLimiter.js', () => ({
  default: (req, res, next) => next(),
}));

// Mock reminder queue
jest.unstable_mockModule('../../queues/taskReminderJob.js', () => ({
  scheduleTaskReminder: jest.fn(),
  cancelTaskReminder: jest.fn(),
}));

// Mock Google Calendar queue
jest.unstable_mockModule('../../queues/googleCalendarJobs.js', () => ({
  enqueueCalendarCreate: jest.fn(),
  enqueueCalendarUpdate: jest.fn(),
  enqueueCalendarDelete: jest.fn(),
}));

// Mock MinIO
jest.unstable_mockModule('../../connections/minio.js', () => ({
  minioClient: {
    send: jest.fn(),
  },
}));

const {default: app} = await import('../../app.js');

const {User, Task, TaskCollaborator, AuditLog} =
  await import('../../models/index.js');

const {TaskAttachment} =
  await import('../../models/taskAttachmentModel.js');

const {minioClient} = await import('../../connections/minio.js');

const config = (await import('../../config/index.js')).default;

describe('Task Attachment API Integration Tests', () => {
  let owner;
  let editor;
  let viewer;
  let ownerToken;
  let editorToken;
  let viewerToken;
  let task;
  let attachment;

  const pngBuffer = Buffer.from(
      'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwC' +
      'AAAAC0lEQVR42mP8/x8AAwMCAO+/pV8AAAAASUVORK5CYII=',
      'base64',
  );

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Test@12345', 10);

    owner = await User.create({
      username: `owner_${randomUUID()}`,
      email: `owner_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    editor = await User.create({
      username: `editor_${randomUUID()}`,
      email: `editor_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    viewer = await User.create({
      username: `viewer_${randomUUID()}`,
      email: `viewer_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    ownerToken = jwt.sign(
        {id: owner.id, username: owner.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    editorToken = jwt.sign(
        {id: editor.id, username: editor.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    viewerToken = jwt.sign(
        {id: viewer.id, username: viewer.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    task = await Task.create({
      title: 'Attachment test task',
      description: 'Testing attachment functionality',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000),
      status: 'pending',
      userId: owner.id,
    });

    await TaskCollaborator.create({
      taskId: task.id,
      userId: editor.id,
      role: 'editor',
    });

    await TaskCollaborator.create({
      taskId: task.id,
      userId: viewer.id,
      role: 'viewer',
    });

    attachment = await TaskAttachment.create({
      taskId: task.id,
      uploadedBy: owner.id,
      originalName: 'sample.png',
      storageKey: 'attachments/sample-test.png',
      mimeType: 'image/png',
      fileSize: pngBuffer.length,
    });
  });

  afterAll(async () => {
    await AuditLog.destroy({
      where: {taskId: task.id},
    });

    await TaskAttachment.destroy({
      where: {taskId: task.id},
      force: true,
    });

    await TaskCollaborator.destroy({
      where: {taskId: task.id},
      force: true,
    });

    await Task.destroy({
      where: {id: task.id},
      force: true,
    });

    await User.destroy({
      where: {
        id: [owner.id, editor.id, viewer.id],
      },
      force: true,
    });
  });

  // UPLOAD ATTACHMENT

  describe('POST /tasks/:taskId/attachments', () => {
    test('should upload a file successfully', async () => {
      minioClient.send.mockResolvedValue({});

      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .attach('file', pngBuffer, {
            filename: 'test.png',
            contentType: 'image/png',
          });

      expect(response.statusCode).toBe(201);
      expect(response.body.message).toBe('File uploaded Successfully');
      expect(response.body.data.originalName).toBe('test.png');
    });

    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .attach('file', pngBuffer, {
            filename: 'test.png',
            contentType: 'image/png',
          });

      expect(response.statusCode).toBe(401);
    });

    test('should reject requests without a file', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(400);
    });

    test('should reject invalid file content', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .attach('file', Buffer.from('This is not an image'), {
            filename: 'fake.png',
            contentType: 'image/png',
          });

      expect(response.statusCode).toBe(422);
    });

    test('should reject viewers from uploading files', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${viewerToken}`)
          .attach('file', pngBuffer, {
            filename: 'test.png',
            contentType: 'image/png',
          });

      expect(response.statusCode).toBe(403);
    });

    test('should allow editors to upload files', async () => {
      minioClient.send.mockResolvedValue({});

      const response = await request(app)
          .post(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${editorToken}`)
          .attach('file', pngBuffer, {
            filename: 'editor.png',
            contentType: 'image/png',
          });

      expect(response.statusCode).toBe(201);
    });
  });

  // GET ALL ATTACHMENTS

  describe('GET /tasks/:taskId/attachments', () => {
    test('should fetch all attachments successfully', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.allFiles.length).toBeGreaterThan(0);
    });

    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/attachments`);

      expect(response.statusCode).toBe(401);
    });

    test('should allow viewers to fetch attachments', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/attachments`)
          .set('Authorization', `Bearer ${viewerToken}`);

      expect(response.statusCode).toBe(200);
    });
  });

  // DOWNLOAD ATTACHMENT

  describe('GET /tasks/:taskId/attachments/:attachmentId/download', () => {
    test('should download an attachment successfully', async () => {
      minioClient.send.mockResolvedValue({
        Body: Readable.from([pngBuffer]),
      });

      const response = await request(app)
          .get(
              `/tasks/${task.id}/attachments/${attachment.id}/download`,
          )
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.headers['content-type']).toContain('image/png');
      expect(response.headers['content-disposition'])
          .toContain('sample.png');
    });

    test('should allow viewers to download attachments', async () => {
      minioClient.send.mockResolvedValue({
        Body: Readable.from([pngBuffer]),
      });

      const response = await request(app)
          .get(
              `/tasks/${task.id}/attachments/${attachment.id}/download`,
          )
          .set('Authorization', `Bearer ${viewerToken}`);

      expect(response.statusCode).toBe(200);
    });

    test('should return 404 for nonexistent attachments', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/attachments/999999/download`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(404);
    });

    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .get(
              `/tasks/${task.id}/attachments/${attachment.id}/download`,
          );

      expect(response.statusCode).toBe(401);
    });
  });

  // DELETE ATTACHMENT

  describe('DELETE /tasks/:taskId/attachments/:attachmentId', () => {
    test('should reject viewers from deleting attachments', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/attachments/${attachment.id}`)
          .set('Authorization', `Bearer ${viewerToken}`);

      expect(response.statusCode).toBe(403);
    });

    test('should return 404 for nonexistent attachments', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/attachments/999999`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(404);
    });

    test('should delete an attachment successfully', async () => {
      minioClient.send.mockResolvedValue({});

      const response = await request(app)
          .delete(`/tasks/${task.id}/attachments/${attachment.id}`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe('Attachment deleted Successfully');

      const deletedAttachment = await TaskAttachment.findByPk(
          attachment.id,
      );

      expect(deletedAttachment).toBeNull();
    });
  });
});
