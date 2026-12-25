import swaggerJsdoc from 'swagger-jsdoc';

const options = {
  definition: {
    openapi: '3.0.0',

    info: {
      title: 'Personal Task Manager API',
      version: '1.0.0',
      description: 'API documentation for Personal Task Manager',
    },

    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Local development server',
      },
    ],

    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },

      schemas: {
        Task: {
          type: 'object',
          properties: {
            id: {
              type: 'integer',
              example: 1,
            },
            title: {
              type: 'string',
              example: 'Complete project',
            },
            description: {
              type: 'string',
              example: 'Complete the task manager API',
            },
            priority: {
              type: 'string',
              enum: ['low', 'medium', 'high'],
              example: 'high',
            },
            dueDate: {
              type: 'string',
              format: 'date',
              example: '2026-12-15',
            },
            status: {
              type: 'string',
              enum: ['pending', 'completed'],
              example: 'pending',
            },
          },
        },
      },
    },

    paths: {
      // REGISTER
      '/auth/register': {
        post: {
          summary: 'Register a new user',
          tags: ['Authentication'],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['username', 'email', 'password'],
                  properties: {
                    username: {
                      type: 'string',
                      example: 'john',
                    },
                    email: {
                      type: 'string',
                      example: 'john@gmail.com',
                    },
                    password: {
                      type: 'string',
                      example: 'password123',
                    },
                  },
                },
              },
            },
          },

          responses: {
            201: {
              description: 'User registered successfully',
            },
            400: {
              description: 'Invalid input',
            },
            409: {
              description: 'User already exists',
            },
          },
        },
      },
      '/auth/verify-email': {
        post: {
          summary: 'Verify user email using OTP',
          tags: ['Authentication'],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'otp'],
                  properties: {
                    email: {
                      type: 'string',
                      example: 'john@gmail.com',
                    },
                    otp: {
                      type: 'string',
                      example: '123456',
                    },
                  },
                },
              },
            },
          },

          responses: {
            200: {
              description: 'Email verified successfully',
            },
            400: {
              description: 'Invalid OTP or OTP expired',
            },
            404: {
              description: 'User not found',
            },
            500: {
              description: 'Internal server error',
            },
          },
        },
      },

      // LOGIN
      '/auth/login': {
        post: {
          summary: 'Login user',
          tags: ['Authentication'],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['username', 'password'],
                  properties: {
                    username: {
                      type: 'string',
                      example: 'john',
                    },
                    password: {
                      type: 'string',
                      example: 'password123',
                    },
                  },
                },
              },
            },
          },

          responses: {
            200: {
              description: 'Login successful',
            },
            400: {
              description: 'Missing required fields',
            },
            401: {
              description: 'Invalid credentials',
            },
          },
        },
      },

      // CREATE TASK AND GET ALL TASKS
      '/tasks': {
        post: {
          summary: 'Create a new task',
          tags: ['Tasks'],
          security: [{bearerAuth: []}],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: [
                    'title',
                    'priority',
                    'dueDate',
                    'status',
                  ],
                  properties: {
                    title: {
                      type: 'string',
                      example: 'Learn Swagger',
                    },
                    description: {
                      type: 'string',
                      example: 'Document all API endpoints',
                    },
                    priority: {
                      type: 'string',
                      enum: ['low', 'medium', 'high'],
                      example: 'high',
                    },
                    dueDate: {
                      type: 'string',
                      format: 'date',
                      example: '2026-12-15',
                    },
                    status: {
                      type: 'string',
                      enum: ['pending', 'completed'],
                      example: 'pending',
                    },
                    reminderMinutes: {
                      type: 'integer',
                      example: 10,
                    },

                    reminderSent: {
                      type: 'boolean',
                      example: false,
                      default: false,
                    },
                  },
                },
              },
            },
          },

          responses: {
            201: {
              description: 'Task created successfully',
            },
            400: {
              description: 'Invalid task data',
            },
            401: {
              description: 'Unauthorized',
            },
          },
        },

        get: {
          summary: 'Get all tasks with filtering and sorting',
          tags: ['Tasks'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'query',
              name: 'priority',
              schema: {
                type: 'string',
                enum: ['low', 'medium', 'high'],
              },
              description: 'Filter by priority',
            },
            {
              in: 'query',
              name: 'status',
              schema: {
                type: 'string',
                enum: ['pending', 'completed'],
              },
              description: 'Filter by task status',
            },
            {
              in: 'query',
              name: 'fromDate',
              schema: {
                type: 'string',
                format: 'date',
              },
              description: 'Filter tasks from this due date',
            },
            {
              in: 'query',
              name: 'toDate',
              schema: {
                type: 'string',
                format: 'date',
              },
              description: 'Filter tasks up to this due date',
            },
            {
              in: 'query',
              name: 'sortBy',
              schema: {
                type: 'string',
                enum: ['priority', 'dueDate'],
              },
              description: 'Sort tasks by priority or due date',
            },
            {
              in: 'query',
              name: 'order',
              schema: {
                type: 'string',
                enum: ['ASC', 'DESC'],
              },
              description: 'Sorting order',
            },
            {
              in: 'query',
              name: 'page',
              schema: {
                type: 'integer',
                minimum: 1,
                default: 1,
              },
              description: 'page Number',
            },
            {
              in: 'query',
              name: 'limit',
              schema: {
                type: 'integer',
                minimum: 1,
                maximum: 100,
                default: 10,
              },
              description: 'Number of tasks per page',
            },
          ],

          responses: {
            200: {
              description: 'Tasks retrieved successfully',
            },
            400: {
              description: 'Invalid filter or sorting parameters',
            },
            401: {
              description: 'Unauthorized',
            },
          },
        },
      },

      // GET, UPDATE AND DELETE TASK BY ID
      '/tasks/{id}': {
        get: {
          summary: 'Get a particular task',
          tags: ['Tasks'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'Task ID',
            },
          ],

          responses: {
            200: {
              description: 'Task retrieved successfully',
            },
            401: {
              description: 'Unauthorized',
            },
            404: {
              description: 'Task not found',
            },
          },
        },

        put: {
          summary: 'Update a task',
          tags: ['Tasks'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'Task ID',
            },
          ],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  properties: {
                    title: {
                      type: 'string',
                      example: 'Updated task',
                    },
                    description: {
                      type: 'string',
                      example: 'Updated description',
                    },
                    priority: {
                      type: 'string',
                      enum: ['low', 'medium', 'high'],
                    },
                    dueDate: {
                      type: 'string',
                      format: 'date',
                    },
                    status: {
                      type: 'string',
                      enum: ['pending', 'completed'],
                    },
                    reminderMinutes: {
                      type: 'integer',
                      example: 10,
                    },

                    reminderSent: {
                      type: 'boolean',
                      example: false,
                      default: false,
                    },
                  },
                },
              },
            },
          },

          responses: {
            200: {
              description: 'Task updated successfully',
            },
            400: {
              description: 'Invalid task data',
            },
            401: {
              description: 'Unauthorized',
            },
            404: {
              description: 'Task not found',
            },
          },
        },

        delete: {
          summary: 'Delete a task',
          tags: ['Tasks'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'id',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'Task ID',
            },
          ],

          responses: {
            200: {
              description: 'Task deleted successfully',
            },
            401: {
              description: 'Unauthorized',
            },
            404: {
              description: 'Task not found',
            },
          },
        },
      },

      // ADD AND GET ALL COLLABORATORS
      '/tasks/{taskId}/collaborators': {
        post: {
          summary: 'Add a collaborator to a task',
          tags: ['Task Collaborators'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
          ],

          requestBody: {
            required: true,
            content: {
              'application/json': {
                schema: {
                  type: 'object',
                  required: ['email', 'role'],
                  properties: {
                    email: {
                      type: 'string',
                      example: 'divya@example.com',
                    },
                    role: {
                      type: 'string',
                      enum: ['editor', 'viewer'],
                      example: 'editor',
                    },
                  },
                },
              },
            },
          },

          responses: {
            201: {
              description: 'Collaborator added successfully',
            },
            400: {
              description: 'Invalid input',
            },
            401: {
              description: 'Unauthorized',
            },
            403: {
              description: 'Only task owner can add collaborators',
            },
            404: {
              description: 'Task or user not found',
            },
            409: {
              description: 'User is already a collaborator',
            },
          },
        },

        get: {
          summary: 'Get all collaborators of a task',
          tags: ['Task Collaborators'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
          ],

          responses: {
            200: {
              description: 'Collaborators fetched successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: 'collaborators fetched Successfully',
                      },
                      allCollaborators: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: {
                              type: 'integer',
                              example: 1,
                            },
                            taskId: {
                              type: 'integer',
                              example: 12,
                            },
                            userId: {
                              type: 'integer',
                              example: 15,
                            },
                            role: {
                              type: 'string',
                              enum: ['editor', 'viewer'],
                              example: 'editor',
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Unauthorized',
            },
            403: {
              description: 'Only task owner can view collaborators',
            },
            404: {
              description: 'Task or collaborators not found',
            },
          },
        },
      },

      // REMOVE COLLABORATOR
      '/tasks/{taskId}/collaborators/{collaboratorId}': {
        delete: {
          summary: 'Remove a collaborator from a task',
          tags: ['Task Collaborators'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
            {
              in: 'path',
              name: 'collaboratorId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the collaborator to remove',
            },
          ],

          responses: {
            200: {
              description: 'Collaborator deleted successfully',
            },
            401: {
              description: 'Unauthorized',
            },
            403: {
              description: 'Only task owner can remove collaborators',
            },
            404: {
              description: 'Task or collaborator not found',
            },
          },
        },
      },
      // TASK ATTACHMENTS
      '/tasks/{taskId}/attachments': {
        post: {
          summary: 'Upload an attachment to a task',
          tags: ['Task Attachments'],
          security: [{bearerAuth: []}],

          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
          ],

          requestBody: {
            required: true,
            content: {
              'multipart/form-data': {
                schema: {
                  type: 'object',
                  required: ['file'],
                  properties: {
                    file: {
                      type: 'string',
                      format: 'binary',
                      description: 'Attachment to upload (maximum 5 MB)',
                    },
                  },
                },
              },
            },
          },

          responses: {
            201: {
              description: 'File uploaded successfully',
            },
            400: {
              description: 'File is missing or invalid',
            },
            401: {
              description: 'Unauthorized',
            },
            403: {
              description: 'User does not have permission to upload',
            },
            404: {
              description: 'Task not found',
            },
            413: {
              description: 'File size exceeds the allowed limit',
            },
            415: {
              description: 'Unsupported file type',
            },
            500: {
              description: 'Internal server error',
            },
          },
        },
        // GET TASK ATTACHMENTS
        get: {
          summary: 'Get all attachments of a task',
          tags: ['Task Attachments'],
          security: [{bearerAuth: []}],
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
          ],
          responses: {
            200: {
              description: 'Attachments retrieved successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: 'Attachments retrieved successfully',
                      },
                      data: {
                        type: 'array',
                        items: {
                          type: 'object',
                          properties: {
                            id: {
                              type: 'integer',
                              example: 1,
                            },
                            taskId: {
                              type: 'integer',
                              example: 10,
                            },
                            uploadedBy: {
                              type: 'integer',
                              example: 5,
                            },
                            originalName: {
                              type: 'string',
                              example: 'document.pdf',
                            },
                            mimeType: {
                              type: 'string',
                              example: 'application/pdf',
                            },
                            fileSize: {
                              type: 'integer',
                              example: 204800,
                            },
                            createdAt: {
                              type: 'string',
                              format: 'date-time',
                            },
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Unauthorized',
            },
            403: {
              description: 'User does not have access to this task',
            },
            404: {
              description: 'Task not found',
            },
            500: {
              description: 'Internal server error',
            },
          },
        },
      },

      // DOWNLOAD TASK ATTACHMENT
      '/tasks/{taskId}/attachments/{attachmentId}/download': {
        get: {
          summary: 'Download an attachment from a task',
          tags: ['Task Attachments'],
          security: [{bearerAuth: []}],
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {type: 'integer'},
              description: 'ID of the task',
            },
            {
              in: 'path',
              name: 'attachmentId',
              required: true,
              schema: {type: 'integer'},
              description: 'ID of the attachment to download',
            },
          ],
          responses: {
            200: {
              description: 'File downloaded successfully',
              content: {
                'application/octet-stream': {
                  schema: {
                    type: 'string',
                    format: 'binary',
                  },
                },
              },
            },
            401: {description: 'Unauthorized'},
            403: {description: 'User does not have access to this task'},
            404: {description: 'Task or attachment not found'},
            500: {description: 'Internal server error'},
          },
        },
      },
      '/tasks/{taskId}/attachments/{attachmentId}': {
        delete: {
          summary: 'Delete a task attachment',
          tags: ['Task Attachments'],
          security: [
            {
              bearerAuth: [],
            },
          ],
          parameters: [
            {
              name: 'taskId',
              in: 'path',
              required: true,
              description: 'ID of the task',
              schema: {
                type: 'integer',
              },
            },
            {
              name: 'attachmentId',
              in: 'path',
              required: true,
              description: 'ID of the attachment to delete',
              schema: {
                type: 'integer',
              },
            },
          ],
          responses: {
            200: {
              description: 'Attachment deleted successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: 'Attachment deleted successfully',
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Authentication required',
            },
            403: {
              description: `You do not have permission to delete 
              this attachment`,
            },
            404: {
              description: 'Task or attachment not found',
            },
            500: {
              description: 'Internal server error',
            },
          },
        },
      },


      // GOOGLE CALENDAR AUTHENTICATION
      '/auth/google': {
        get: {
          summary: 'Generate Google Calendar authorization URL',
          tags: ['Google Calendar'],
          security: [{bearerAuth: []}],
          responses: {
            200: {
              description: 'Google authorization URL generated successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: `Google authorization URL generated
                        successfully`,
                      },
                      authUrl: {
                        type: 'string',
                        example: 'https://accounts.google.com/o/oauth2/v2/auth',
                      },
                    },
                  },
                },
              },
            },
            401: {
              description: 'Unauthorized',
            },
          },
        },

        // DISCONNECT GOOGLE CALENDAR
        delete: {
          summary: 'Disconnect Google Calendar',
          description: `Revokes Google access and clears the 
          stored OAuth tokens for the logged-in user.`,
          tags: ['Google Calendar'],
          security: [{bearerAuth: []}],

          responses: {
            200: {
              description: 'Google Calendar disconnected successfully',
              content: {
                'application/json': {
                  schema: {
                    type: 'object',
                    properties: {
                      message: {
                        type: 'string',
                        example: 'disconnected successfully',
                      },
                      result: {
                        type: 'object',
                        properties: {
                          message: {
                            type: 'string',
                            example: `Google Calendar
                            disconnected successfully`,
                          },
                        },
                      },
                    },
                  },
                },
              },
            },
            400: {
              description: `Google Calendar is already 
              disconnected or refresh token is missing`,
            },
            401: {
              description: 'Unauthorized - Invalid or missing JWT token',
            },
            404: {
              description: 'Google account not found',
            },
            502: {
              description: 'Unable to revoke Google access',
            },
            500: {
              description: 'Internal server error',
            },
          },
        },
      },

      // GOOGLE OAUTH CALLBACK
      '/auth/google/callback': {
        get: {
          summary: 'Handle Google OAuth callback',
          tags: ['Google Calendar'],
          parameters: [
            {
              in: 'query',
              name: 'code',
              schema: {
                type: 'string',
              },
              description: 'Authorization code returned by Google',
            },
            {
              in: 'query',
              name: 'state',
              schema: {
                type: 'string',
              },
              description: 'OAuth state used to identify the requesting user',
            },
            {
              in: 'query',
              name: 'error',
              schema: {
                type: 'string',
              },
              description: 'Error returned by Google if authorization fails',
            },
          ],
          responses: {
            200: {
              description: 'Google Calendar connected successfully',
            },
            400: {
              description: `Invalid, expired, or missing OAuth
              state or authorization code`,
            },
            500: {
              description: 'Google authentication failed',
            },
          },
        },
      },

      // ADD TASK TO GOOGLE CALENDAR
      '/google-calendar/tasks/{taskId}': {
        post: {
          summary: 'Add a task to Google Calendar',
          tags: ['Google Calendar'],
          security: [{bearerAuth: []}],
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task to add to Google Calendar',
            },
          ],
          responses: {
            201: {
              description: 'Task added to Google Calendar successfully',
            },
            400: {
              description: 'Google Calendar is not connected',
            },
            401: {
              description: 'Unauthorized or invalid Google credentials',
            },
            404: {
              description: 'Task not found',
            },
            409: {
              description: 'Task is already added to Google Calendar',
            },
          },
        },

        // DELETE TASK FROM GOOGLE CALENDAR
        delete: {
          summary: 'Delete a task event from Google Calendar',
          tags: ['Google Calendar'],
          security: [{bearerAuth: []}],
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: `ID of the task whose Google Calendar
               event should be deleted`,
            },
          ],
          responses: {
            200: {
              description: 'Google Calendar event deleted successfully',
            },
            401: {
              description: 'Unauthorized or invalid Google credentials',
            },
            404: {
              description: 'Google Calendar event not found',
            },
          },
        },
      },
      '/audit-logs': {
        get: {
          summary: 'Get all audit logs (Admin only)',
          tags: ['Audit Logs'],
          security: [{bearerAuth: []}],
          responses: {
            200: {
              description: 'Audit logs fetched successfully',
            },
            401: {
              description: 'Unauthorized or invalid token',
            },
            403: {
              description: 'Admin access required',
            },
            404: {
              description: 'No audit logs found',
            },
          },
        },
      },

      '/tasks/{taskId}/audit-logs': {
        get: {
          summary: 'Get audit logs for a particular task',
          tags: ['Audit Logs'],
          security: [{bearerAuth: []}],
          parameters: [
            {
              in: 'path',
              name: 'taskId',
              required: true,
              schema: {
                type: 'integer',
              },
              description: 'ID of the task',
            },
          ],
          responses: {
            200: {
              description: 'Task audit logs fetched successfully',
            },
            401: {
              description: 'Unauthorized or invalid token',
            },
            403: {
              description: 'User does not have access to this task',
            },
            404: {
              description: 'No audit logs found',
            },
          },
        },
      },
    },
  },

  apis: [],
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;
