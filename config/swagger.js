import swaggerJsdoc from 'swagger-jsdoc';

const options = {
    definition: {
        openapi: '3.0.0',

        info: {
            title: 'Personal Task Manager API',
            version: '1.0.0',
            description: 'API documentation for Personal Task Manager'
        },

        servers: [
            {
                url: 'http://localhost:3000',
                description: 'Local development server'
            }
        ],

        components: {
            securitySchemes: {
                bearerAuth: {
                    type: 'http',
                    scheme: 'bearer',
                    bearerFormat: 'JWT'
                }
            },

            schemas: {
                Task: {
                    type: 'object',
                    properties: {
                        id: {
                            type: 'integer',
                            example: 1
                        },
                        title: {
                            type: 'string',
                            example: 'Complete project'
                        },
                        description: {
                            type: 'string',
                            example: 'Complete the task manager API'
                        },
                        priority: {
                            type: 'string',
                            enum: ['low', 'medium', 'high'],
                            example: 'high'
                        },
                        dueDate: {
                            type: 'string',
                            format: 'date',
                            example: '2026-12-15'
                        },
                        status: {
                            type: 'string',
                            enum: ['pending', 'completed'],
                            example: 'pending'
                        }
                    }
                }
            }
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
                                            example: 'john'
                                        },
                                        email: {
                                            type: 'string',
                                            example: 'john@gmail.com'
                                        },
                                        password: {
                                            type: 'string',
                                            example: 'password123'
                                        }
                                    }
                                }
                            }
                        }
                    },

                    responses: {
                        201: {
                            description: 'User registered successfully'
                        },
                        400: {
                            description: 'Invalid input'
                        },
                        409: {
                            description: 'User already exists'
                        }
                    }
                }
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
                                            example: 'john'
                                        },
                                        password: {
                                            type: 'string',
                                            example: 'password123'
                                        }
                                    }
                                }
                            }
                        }
                    },

                    responses: {
                        200: {
                            description: 'Login successful'
                        },
                        400: {
                            description: 'Missing required fields'
                        },
                        401: {
                            description: 'Invalid credentials'
                        }
                    }
                }
            },

            // CREATE TASK
            '/tasks': {
                post: {
                    summary: 'Create a new task',
                    tags: ['Tasks'],
                    security: [{ bearerAuth: [] }],

                    requestBody: {
                        required: true,
                        content: {
                            'application/json': {
                                schema: {
                                    type: 'object',
                                    required: ['title', 'priority', 'dueDate', 'status'],
                                    properties: {
                                        title: {
                                            type: 'string',
                                            example: 'Learn Swagger'
                                        },
                                        description: {
                                            type: 'string',
                                            example: 'Document all API endpoints'
                                        },
                                        priority: {
                                            type: 'string',
                                            enum: ['low', 'medium', 'high'],
                                            example: 'high'
                                        },
                                        dueDate: {
                                            type: 'string',
                                            format: 'date',
                                            example: '2026-12-15'
                                        },
                                        status: {
                                            type: 'string',
                                            enum: ['pending', 'completed'],
                                            example: 'pending'
                                        }
                                    }
                                }
                            }
                        }
                    },

                    responses: {
                        201: {
                            description: 'Task created successfully'
                        },
                        400: {
                            description: 'Invalid task data'
                        },
                        401: {
                            description: 'Unauthorized'
                        }
                    }
                },

                // GET ALL TASKS
                get: {
                    summary: 'Get all tasks with filtering and sorting',
                    tags: ['Tasks'],
                    security: [{ bearerAuth: [] }],

                    parameters: [
                        {
                            in: 'query',
                            name: 'priority',
                            schema: {
                                type: 'string',
                                enum: ['low', 'medium', 'high']
                            },
                            description: 'Filter by priority'
                        },
                        {
                            in: 'query',
                            name: 'status',
                            schema: {
                                type: 'string',
                                enum: ['pending', 'completed']
                            },
                            description: 'Filter by task status'
                        },
                        {
                            in: 'query',
                            name: 'fromDate',
                            schema: {
                                type: 'string',
                                format: 'date'
                            },
                            description: 'Filter tasks from this due date'
                        },
                        {
                            in: 'query',
                            name: 'toDate',
                            schema: {
                                type: 'string',
                                format: 'date'
                            },
                            description: 'Filter tasks up to this due date'
                        },
                        {
                            in: 'query',
                            name: 'sortBy',
                            schema: {
                                type: 'string',
                                enum: ['priority', 'dueDate']
                            },
                            description: 'Sort tasks by priority or due date'
                        },
                        {
                            in: 'query',
                            name: 'order',
                            schema: {
                                type: 'string',
                                enum: ['ASC', 'DESC']
                            },
                            description: 'Sorting order'
                        }
                    ],

                    responses: {
                        200: {
                            description: 'Tasks retrieved successfully'
                        },
                        400: {
                            description: 'Invalid filter or sorting parameters'
                        },
                        401: {
                            description: 'Unauthorized'
                        }
                    }
                }
            },

            // GET TASK BY ID
            '/tasks/{id}': {
                get: {
                    summary: 'Get a particular task',
                    tags: ['Tasks'],
                    security: [{ bearerAuth: [] }],

                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: {
                                type: 'integer'
                            },
                            description: 'Task ID'
                        }
                    ],

                    responses: {
                        200: {
                            description: 'Task retrieved successfully'
                        },
                        401: {
                            description: 'Unauthorized'
                        },
                        404: {
                            description: 'Task not found'
                        }
                    }
                },

                // UPDATE TASK
                put: {
                    summary: 'Update a task',
                    tags: ['Tasks'],
                    security: [{ bearerAuth: [] }],

                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: {
                                type: 'integer'
                            },
                            description: 'Task ID'
                        }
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
                                            example: 'Updated task'
                                        },
                                        description: {
                                            type: 'string',
                                            example: 'Updated description'
                                        },
                                        priority: {
                                            type: 'string',
                                            enum: ['low', 'medium', 'high']
                                        },
                                        dueDate: {
                                            type: 'string',
                                            format: 'date'
                                        },
                                        status: {
                                            type: 'string',
                                            enum: ['pending', 'completed']
                                        }
                                    }
                                }
                            }
                        }
                    },

                    responses: {
                        200: {
                            description: 'Task updated successfully'
                        },
                        400: {
                            description: 'Invalid task data'
                        },
                        401: {
                            description: 'Unauthorized'
                        },
                        404: {
                            description: 'Task not found'
                        }
                    }
                },

                // DELETE TASK
                delete: {
                    summary: 'Delete a task',
                    tags: ['Tasks'],
                    security: [{ bearerAuth: [] }],

                    parameters: [
                        {
                            in: 'path',
                            name: 'id',
                            required: true,
                            schema: {
                                type: 'integer'
                            },
                            description: 'Task ID'
                        }
                    ],

                    responses: {
                        200: {
                            description: 'Task deleted successfully'
                        },
                        401: {
                            description: 'Unauthorized'
                        },
                        404: {
                            description: 'Task not found'
                        }
                    }
                }
            }
        }
    },

    apis: []
};

const swaggerSpec = swaggerJsdoc(options);

export default swaggerSpec;