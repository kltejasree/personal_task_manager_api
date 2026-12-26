import {jest} from '@jest/globals';
import request from 'supertest';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';
import {randomUUID} from 'crypto';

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

const {default: app} = await import('../../app.js');

const {User, Task, TaskCollaborator, AuditLog} =
  await import('../../models/index.js');

const config = (await import('../../config/index.js')).default;

describe('Task Collaborator API Integration Tests', () => {
  let owner;
  let collaborator;
  let anotherUser;
  let ownerToken;
  let collaboratorToken;
  let task;
  let collaboratorId;

  beforeAll(async () => {
    const passwordHash = await bcrypt.hash('Test@12345', 10);

    owner = await User.create({
      username: `owner_${randomUUID()}`,
      email: `owner_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    collaborator = await User.create({
      username: `collab_${randomUUID()}`,
      email: `collab_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    anotherUser = await User.create({
      username: `another_${randomUUID()}`,
      email: `another_${randomUUID()}@test.com`,
      password: passwordHash,
      isEmailVerified: true,
    });

    ownerToken = jwt.sign(
        {id: owner.id, username: owner.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    collaboratorToken = jwt.sign(
        {id: collaborator.id, username: collaborator.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    anotherUserToken = jwt.sign(
        {id: anotherUser.id, username: anotherUser.username},
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );

    task = await Task.create({
      title: 'Collaborator test task',
      description: 'Testing collaborator functionality',
      priority: 'high',
      dueDate: new Date(Date.now() + 86400000),
      status: 'pending',
      userId: owner.id,
    });
  });

  afterAll(async () => {
    await AuditLog.destroy({
      where: {
        userId: [owner.id, collaborator.id, anotherUser.id],
      },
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
        id: [owner.id, collaborator.id, anotherUser.id],
      },
      force: true,
    });
  });

  // ADD COLLABORATOR

  describe('POST /tasks/:taskId/collaborators', () => {
    test('should add an editor successfully', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            email: collaborator.email,
            role: 'editor',
          });

      expect(response.statusCode).toBe(201);
      expect(response.body.message).toBe('Colloborator added successfully');

      const record = await TaskCollaborator.findOne({
        where: {
          taskId: task.id,
          userId: collaborator.id,
        },
      });

      expect(record).not.toBeNull();
      expect(record.role).toBe('editor');
      collaboratorId = record.id;
    });

    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .send({
            email: collaborator.email,
            role: 'viewer',
          });

      expect(response.statusCode).toBe(401);
    });

    test('should reject an invalid role', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            email: anotherUser.email,
            role: 'admin',
          });

      expect(response.statusCode).toBe(400);
    });

    test('should reject an invalid email', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            email: 'invalid-email',
            role: 'viewer',
          });

      expect(response.statusCode).toBe(400);
    });

    test('should return 404 for a nonexistent user', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            email: 'unknown@test.com',
            role: 'viewer',
          });

      expect(response.statusCode).toBe(404);
    });

    test('should prevent duplicate collaborators', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`)
          .send({
            email: collaborator.email,
            role: 'editor',
          });

      expect(response.statusCode).toBe(409);
    });

    test('should prevent non-owners from adding collaborators', async () => {
      const response = await request(app)
          .post(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${collaboratorToken}`)
          .send({
            email: anotherUser.email,
            role: 'viewer',
          });

      expect(response.statusCode).toBe(403);
    });
  });

  // GET COLLABORATORS

  describe('GET /tasks/:taskId/collaborators', () => {
    test('should fetch collaborators successfully', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.allCollaborators).toHaveLength(1);
    });

    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/collaborators`);

      expect(response.statusCode).toBe(401);
    });

    test('should prevent non-owners from fetching collaborators', async () => {
      const response = await request(app)
          .get(`/tasks/${task.id}/collaborators`)
          .set('Authorization', `Bearer ${collaboratorToken}`);

      expect(response.statusCode).toBe(403);
    });

    test('should return 404 when task does not exist', async () => {
      const response = await request(app)
          .get('/tasks/999999/collaborators')
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(404);
    });
  });

  // DELETE COLLABORATOR

  describe('DELETE /tasks/:taskId/collaborators/:collaboratorId', () => {
    test('should reject unauthenticated requests', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/collaborators/${collaboratorId}`);

      expect(response.statusCode).toBe(401);
    });

    test('should prevent non-owners from removing collaborators', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/collaborators/${collaboratorId}`)
          .set('Authorization', `Bearer ${collaboratorToken}`);

      expect(response.statusCode).toBe(403);
    });

    test('should return 404 for nonexistent collaborator', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/collaborators/999999`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(404);
    });

    test('should remove collaborator successfully', async () => {
      const response = await request(app)
          .delete(`/tasks/${task.id}/collaborators/${collaboratorId}`)
          .set('Authorization', `Bearer ${ownerToken}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe('Collaborator Deleted Successfully');

      const record = await TaskCollaborator.findByPk(collaboratorId);
      expect(record).toBeNull();
    });
  });
});
