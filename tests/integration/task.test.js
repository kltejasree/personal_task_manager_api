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

// Mock background reminder queue
jest.unstable_mockModule('../../queues/taskReminderJob.js', () => ({
  scheduleTaskReminder: jest.fn(),
  cancelTaskReminder: jest.fn(),
}));

// Mock Google Calendar background queue
jest.unstable_mockModule('../../queues/googleCalendarJobs.js', () => ({
  enqueueCalendarCreate: jest.fn(),
  enqueueCalendarUpdate: jest.fn(),
  enqueueCalendarDelete: jest.fn(),
}));

// Import after registering mocks
const {default: app} = await import('../../app.js');

const {User, Task, AuditLog} =
  await import('../../models/index.js');

const config = (await import('../../config/index.js')).default;

describe('Task API Integration Tests', () => {
  let testUser;
  let token;
  let createdTaskId;

  const uniqueId = randomUUID();

  beforeAll(async () => {
    const hashedPassword = await bcrypt.hash('Test@12345', 10);

    testUser = await User.create({
      username: `task_test_${uniqueId}`,
      email: `task_test_${uniqueId}@example.com`,
      password: hashedPassword,
      isEmailVerified: true,
    });

    token = jwt.sign(
        {
          id: testUser.id,
          username: testUser.username,
        },
        config.jwt.secret,
        {expiresIn: config.jwt.expiresIn},
    );
  });

  afterAll(async () => {
    if (testUser) {
      // Delete audit logs first
      await AuditLog.destroy({
        where: {userId: testUser.id},
      });

      // Delete created task
      if (createdTaskId) {
        await Task.destroy({
          where: {id: createdTaskId},
          force: true,
        });
      }

      // Delete test user
      await User.destroy({
        where: {id: testUser.id},
      });
    }
  });

  // CREATE TASK TESTS

  describe('POST /tasks - Create Task', () => {
    test('should create a task successfully', async () => {
      const response = await request(app)
          .post('/tasks')
          .set('Authorization', `Bearer ${token}`)
          .send({
            title: 'Integration Test Task',
            description: 'Testing task creation',
            priority: 'high',
            dueDate: '2027-01-15',
            status: 'pending',
          });

      expect(response.statusCode).toBe(201);
      expect(response.body.message).toBe('Task saved successfully');
      expect(response.body.details.title).toBe(
          'Integration Test Task',
      );
      expect(response.body.details.status).toBe('pending');

      const task = await Task.findOne({
        where: {
          title: 'Integration Test Task',
          userId: testUser.id,
        },
      });

      expect(task).not.toBeNull();
      createdTaskId = task.id;
    });

    test('should reject task creation without authentication', async () => {
      const response = await request(app)
          .post('/tasks')
          .send({
            title: 'Unauthorized Task',
            priority: 'high',
            dueDate: '2027-01-15',
            status: 'pending',
          });

      expect(response.statusCode).toBe(401);
    });

    test('should reject invalid priority', async () => {
      const response = await request(app)
          .post('/tasks')
          .set('Authorization', `Bearer ${token}`)
          .send({
            title: 'Invalid Priority Task',
            priority: 'urgent',
            dueDate: '2027-01-15',
            status: 'pending',
          });

      expect(response.statusCode).toBe(400);
    });

    test('should reject task creation without title', async () => {
      const response = await request(app)
          .post('/tasks')
          .set('Authorization', `Bearer ${token}`)
          .send({
            priority: 'high',
            dueDate: '2027-01-15',
            status: 'pending',
          });

      expect(response.statusCode).toBe(400);
    });
  });

  // GET ALL TASKS TESTS

  describe('GET /tasks - Get All Tasks', () => {
    test('should fetch all tasks successfully', async () => {
      const response = await request(app)
          .get('/tasks')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe(
          'Tasks fetched successfully',
      );
      expect(Array.isArray(response.body.tasks)).toBe(true);
    });

    test('should reject fetching tasks without authentication', async () => {
      const response = await request(app)
          .get('/tasks');

      expect(response.statusCode).toBe(401);
    });

    test('should fetch tasks filtered by priority', async () => {
      const response = await request(app)
          .get('/tasks?priority=high')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(200);

      response.body.tasks.forEach((task) => {
        expect(task.priority).toBe('high');
      });
    });

    test('should reject an invalid priority filter', async () => {
      const response = await request(app)
          .get('/tasks?priority=urgent')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });

    test('should reject an invalid pagination limit', async () => {
      const response = await request(app)
          .get('/tasks?limit=0')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(400);
    });
  });

  // GET TASK BY ID TESTS

  describe('GET /tasks/:id - Get Particular Task', () => {
    test('should fetch a particular task successfully', async () => {
      const response = await request(app)
          .get(`/tasks/${createdTaskId}`)
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe('Successfully fetched');
      expect(response.body.task.title).toBe(
          'Integration Test Task',
      );
    });

    test('should reject fetching a task without authentication', async () => {
      const response = await request(app)
          .get(`/tasks/${createdTaskId}`);

      expect(response.statusCode).toBe(401);
    });

    test('should return 404 for a non-existing task', async () => {
      const response = await request(app)
          .get('/tasks/99999999')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });
  });

  // UPDATE TASK TESTS

  describe('PUT /tasks/:id - Update Task', () => {
    test('should update a task successfully', async () => {
      const response = await request(app)
          .put(`/tasks/${createdTaskId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({
            title: 'Updated Integration Task',
            priority: 'medium',
          });

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe(
          'Task details updated successfully',
      );
    });

    test('should update only the task title', async () => {
      const response = await request(app)
          .put(`/tasks/${createdTaskId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({
            title: 'Title Changed Successfully',
          });

      expect(response.statusCode).toBe(200);
    });

    test('should reject updating a task without authentication', async () => {
      const response = await request(app)
          .put(`/tasks/${createdTaskId}`)
          .send({
            title: 'Unauthorized Update',
          });

      expect(response.statusCode).toBe(401);
    });

    test('should reject an invalid priority', async () => {
      const response = await request(app)
          .put(`/tasks/${createdTaskId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({
            priority: 'urgent',
          });

      expect(response.statusCode).toBe(400);
    });

    test('should return 404 for a non-existing task', async () => {
      const response = await request(app)
          .put('/tasks/99999999')
          .set('Authorization', `Bearer ${token}`)
          .send({
            title: 'Non Existing Task',
          });

      expect(response.statusCode).toBe(404);
    });

    test('should reject an empty update request', async () => {
      const response = await request(app)
          .put(`/tasks/${createdTaskId}`)
          .set('Authorization', `Bearer ${token}`)
          .send({});

      expect(response.statusCode).toBe(400);
    });
  });
  // DELETE /tasks/:id
  describe('DELETE /tasks/:id', () => {
    let taskId;

    beforeEach(async () => {
      const task = await Task.create({
        title: 'Task to delete',
        description: 'Testing delete functionality',
        priority: 'medium',
        dueDate: new Date(Date.now() + 86400000),
        status: 'pending',
        userId: testUser.id,
      });

      taskId = task.id;
    });

    afterEach(async () => {
      await Task.destroy({
        where: {id: taskId},
        force: true,
      });
    });

    test('should delete a task successfully', async () => {
      const response = await request(app)
          .delete(`/tasks/${taskId}`)
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(200);
      expect(response.body.message).toBe('Task deleted successfully');
    });

    test('should not delete a task without authentication', async () => {
      const response = await request(app)
          .delete(`/tasks/${taskId}`);

      expect(response.statusCode).toBe(401);
    });

    test('should return 404 when deleting a nonexistent task', async () => {
      const response = await request(app)
          .delete('/tasks/999999')
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });

    test('should not fetch a deleted task', async () => {
      await request(app)
          .delete(`/tasks/${taskId}`)
          .set('Authorization', `Bearer ${token}`);

      const response = await request(app)
          .get(`/tasks/${taskId}`)
          .set('Authorization', `Bearer ${token}`);

      expect(response.statusCode).toBe(404);
    });
  });
});
