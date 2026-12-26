
import {
  createTaskSchema,
  updateTaskSchema,
  taskQuerySchema,
} from '../../validations/taskValidation.js';

describe('Create Task Validation', () => {
  test('should accept valid task with high priority', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      description: 'Finish API testing',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
      reminderMinutes: 10,
      reminderSent: false,
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept low priority', () => {
    const result = createTaskSchema.validate({
      title: 'Read documentation',
      priority: 'low',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept medium priority', () => {
    const result = createTaskSchema.validate({
      title: 'Prepare report',
      priority: 'medium',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept completed status', () => {
    const result = createTaskSchema.validate({
      title: 'Finish assignment',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'completed',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept task without description', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
  });

  test('should apply default reminder values', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
    expect(result.value.reminderMinutes).toBe(10);
    expect(result.value.reminderSent).toBe(false);
  });

  test('should reject missing title', () => {
    const result = createTaskSchema.validate({
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject title shorter than 3 characters', () => {
    const result = createTaskSchema.validate({
      title: 'AB',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid priority', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'urgent',
      dueDate: '2026-12-30',
      status: 'pending',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid status', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'in-progress',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject missing due date', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      status: 'pending',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid due date', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: 'invalid-date',
      status: 'pending',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject reminder minutes below 10', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
      reminderMinutes: 5,
    });

    expect(result.error).toBeDefined();
  });

  test('should reject non-integer reminder minutes', () => {
    const result = createTaskSchema.validate({
      title: 'Complete project',
      priority: 'high',
      dueDate: '2026-12-30',
      status: 'pending',
      reminderMinutes: 10.5,
    });

    expect(result.error).toBeDefined();
  });
});

describe('Update Task Validation', () => {
  test('should accept valid title update', () => {
    const result = updateTaskSchema.validate({
      title: 'Updated project title',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid priority update', () => {
    const result = updateTaskSchema.validate({
      priority: 'medium',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid status update', () => {
    const result = updateTaskSchema.validate({
      status: 'completed',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept empty description', () => {
    const result = updateTaskSchema.validate({
      description: '',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept multiple field updates', () => {
    const result = updateTaskSchema.validate({
      title: 'Updated task title',
      priority: 'high',
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
  });

  test('should reject empty update object', () => {
    const result = updateTaskSchema.validate({});

    expect(result.error).toBeDefined();
  });

  test('should reject invalid priority', () => {
    const result = updateTaskSchema.validate({
      priority: 'urgent',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid status', () => {
    const result = updateTaskSchema.validate({
      status: 'in-progress',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject short title', () => {
    const result = updateTaskSchema.validate({
      title: 'AB',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject reminder minutes below 10', () => {
    const result = updateTaskSchema.validate({
      reminderMinutes: 5,
    });

    expect(result.error).toBeDefined();
  });
});

describe('Task Query Validation', () => {
  test('should accept valid priority filter', () => {
    const result = taskQuerySchema.validate({
      priority: 'high',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid status filter', () => {
    const result = taskQuerySchema.validate({
      status: 'pending',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid date filters', () => {
    const result = taskQuerySchema.validate({
      fromDate: '2026-12-25',
      toDate: '2026-12-30',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid sorting', () => {
    const result = taskQuerySchema.validate({
      sortBy: 'dueDate',
      order: 'ASC',
    });

    expect(result.error).toBeUndefined();
  });

  test('should accept valid pagination', () => {
    const result = taskQuerySchema.validate({
      page: 2,
      limit: 20,
    });

    expect(result.error).toBeUndefined();
  });

  test('should apply default pagination values', () => {
    const result = taskQuerySchema.validate({});

    expect(result.error).toBeUndefined();
    expect(result.value.page).toBe(1);
    expect(result.value.limit).toBe(10);
  });

  test('should reject invalid priority', () => {
    const result = taskQuerySchema.validate({
      priority: 'urgent',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid status', () => {
    const result = taskQuerySchema.validate({
      status: 'in-progress',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid sort field', () => {
    const result = taskQuerySchema.validate({
      sortBy: 'title',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid sort order', () => {
    const result = taskQuerySchema.validate({
      order: 'INVALID',
    });

    expect(result.error).toBeDefined();
  });

  test('should reject page number below 1', () => {
    const result = taskQuerySchema.validate({
      page: 0,
    });

    expect(result.error).toBeDefined();
  });

  test('should reject limit below 1', () => {
    const result = taskQuerySchema.validate({
      limit: 0,
    });

    expect(result.error).toBeDefined();
  });

  test('should reject invalid fromDate', () => {
    const result = taskQuerySchema.validate({
      fromDate: 'invalid-date',
    });

    expect(result.error).toBeDefined();
  });
});

