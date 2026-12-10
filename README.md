# Personal Task Manager API

A RESTful API built using **Node.js, Express.js, Sequelize, and MySQL** that allows users to securely manage their personal tasks.

Users can register, log in, create tasks, update tasks, delete tasks, and retrieve tasks with filtering and sorting options.

## Features

### 1. Authentication
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected task routes.
- Users can access only their own tasks.

### 2. Task Management
- Create new tasks.
- Retrieve all tasks.
- Retrieve a particular task by ID.
- Update existing tasks.
- Delete tasks.
- Associate tasks with individual users.

### 3. Filtering and Sorting
- Filter tasks by priority.
- Filter tasks by status.
- Filter tasks by due-date range.
- Sort tasks by priority.
- Sort tasks by due date in ascending or descending order.

### 4. Validation and Error Handling
- Joi validation for user registration and login.
- Joi validation for task creation and update requests.
- Validation of filtering and sorting parameters.
- Centralized error handling using a custom `AppError` class.
- Global error-handling middleware.

### 5. API Documentation
- Swagger documentation for all API endpoints.
- JWT authentication support in Swagger UI.
- Test API endpoints directly through Swagger UI.

### 6. Logging
- Winston logging for authentication and task CRUD operations.
- Display log messages in the terminal.
- Store general application logs in `combined.log`.
- Store error logs separately in `error.log`.

### 7. Rate Limiting
- Manual rate limiting without external rate-limiting libraries.
- Tracks requests using client IP addresses.
- Allows a maximum of 5 requests within a 1-minute window per IP.
- Returns HTTP 429 when the request limit is exceeded.
- Applied to authentication routes.

**Note:** The current implementation uses in-memory storage. Request counters are lost when the application restarts, and separate server instances maintain separate counters.

### 8. Code Quality
- ESLint configured for identifying potential code errors.
- Follows consistent JavaScript coding standards.

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | Backend framework |
| MySQL | Relational database |
| Sequelize | ORM for database operations |
| MySQL2 | MySQL database driver |
| bcrypt | Password hashing |
| JSON Web Token | Authentication |
| Joi | Request data validation |
| dotenv | Environment variable management |
| Swagger | API documentation |
| Nodemon | Automatic server restart |
| Winston | Application logging |
| ESLint | Code quality and linting |

## Project Structure

```text
Personal_Task_Manager_API/
│
├── config/
│   ├── index.js
│   ├── database.js
│   ├── config.cjs
│ 
│
├── controllers/
│   ├── loginController.js
│   ├── registrationController.js
│   └── taskController.js
│
├── middleware/
│   ├── authMiddleware.js
│   ├── errorMiddleware.js
│   └── rateLimiter.js
│
├── migrations/
│
├── models/
│   ├── index.js
│   ├── taskModel.js
│   └── userModel.js
│
├── routes/
│   ├── index.js
│   ├── loginRoutes.js
│   ├── registerRoutes.js
│   └── taskRoutes.js
│
├── services/
│   ├── authService.js
│   └── taskService.js
│
├── swagger/
│   ├── swagger.js
|
├── utils/
│   ├── appError.js
│   ├── logger.js
│   └── testconnection.js
│
├── logs/
│   ├── combined.log
│   └── error.log
|
├── validations/
│   ├── authValidation.js
│   ├── taskValidation.js
│
├── .env
├── .env.example
├── .gitignore
├── .sequelizerc
├── eslint.config.js
├── app.js
├── package.json
└── package-lock.json

```

## Installation and Setup

### 1. Clone the repository

```bash
git clone https://github.com/kltejasree/personal_task_manager_api.git
```

### 2. Navigate to the project directory

```bash
cd personal_task_manager_api
```

### 3. Install dependencies

```bash
npm install
```

### 4. Configure environment variables

Create a `.env` file in the root directory.

Add your database and JWT configuration:

```env
PORT=3000

DB_HOST=localhost
DB_USER=your_database_username
DB_PASSWORD=your_database_password
DB_NAME=personal_task_manager
DB_PORT=3306

JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=1h
```

Replace the example values with your actual configuration. Make sure the environment variable names match those used in your application.

**Important:** Do not commit your `.env` file or expose your database credentials and JWT secret.

### 5. Create the database

Create the MySQL database:

```sql
CREATE DATABASE personal_task_manager;
```

### 6. Run database migrations

```bash
npx sequelize-cli db:migrate
```

### 7. Start the application

For development:

```bash
npm run dev
```

For production:

```bash
npm start
```

The server runs at:

```text
http://localhost:3000
```

## API Endpoints

### Authentication APIs

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a new user |
| POST | `/auth/login` | Login an existing user |

### Task APIs

All task endpoints require JWT authentication.

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a new task |
| GET | `/tasks` | Retrieve all tasks |
| GET | `/tasks/:id` | Retrieve a task by ID |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

## Task Request Examples

### 1. Create a Task

**Endpoint:**

```http
POST /tasks
```

**Request Body:**

```json
{
    "title": "Complete project",
    "description": "Complete Personal Task Manager API",
    "priority": "high",
    "dueDate": "2026-12-15",
    "status": "pending"
}
```

### 2. Get Tasks with Filters

**Endpoint:**

```http
GET /tasks?priority=high&status=pending
```

Available query parameters:

| Parameter | Description | Example |
|---|---|---|
| priority | Filter by priority | `high` |
| status | Filter by status | `pending` |
| fromDate | Start due date | `2026-12-01` |
| toDate | End due date | `2026-12-31` |
| sortBy | Sort field | `dueDate` |
| order | Sorting order | `ASC` or `DESC` |

## Authentication

This project uses JSON Web Tokens (JWT) to protect task-related endpoints.

Authentication steps:

1. Register a new user.
2. Log in using the registered credentials.
3. Receive an authentication token.
4. Include the token in the Authorization header when accessing protected endpoints.

**Authorization Header:**

```text
Authorization: Bearer <your_jwt_token>
```

## Swagger API Documentation

Swagger UI is available at:

```text
http://localhost:3000/api-docs
```

You can use Swagger UI to:

- View all available API endpoints.
- Understand request bodies and query parameters.
- View API response descriptions.
- Authorize using a JWT token.
- Test API endpoints directly from the browser.

## Rate Limiting

Manual rate limiting is implemented using Express middleware without an external rate-limiting package.

- Client IP addresses are used to track requests.
- Each IP address is allowed up to 5 requests within a 1-minute window.
- Requests exceeding the configured limit receive an HTTP 429 response.
- Rate limiting is applied to authentication routes.

**Example response:**

```json
{
    "message": "Too many requests. Please try again later."
}
```

The current implementation uses in-memory storage. Request counters are lost when the application restarts, and separate server instances maintain separate counters.

## Logging

Winston is used for application logging.

The application stores logs in the `logs` directory:

| File | Purpose |
|---|---|
| `combined.log` | Stores general application logs |
| `error.log` | Stores error-level logs |

Log messages can also be viewed in the server terminal.

Sensitive information such as passwords, JWT tokens, and secret keys should never be logged.

## Error Handling

The application uses centralized error-handling middleware to manage API errors.

A custom `AppError` class is used to create application errors with appropriate HTTP status codes.

Common HTTP status codes:

| Status Code | Description |
|---|---|
| 200 | Successful request |
| 201 | Resource created successfully |
| 400 | Bad request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 429 | Too many requests |
| 500 | Internal server error |

## Code Quality

ESLint is configured to identify potential errors and maintain consistent code quality.

Run the following command to check the project:

```bash
npm run lint
```

If a fix script is configured, run:

```bash
npm run lint:fix
```

## Database

The application uses MySQL as its relational database and Sequelize as the ORM.

The main database tables are:

- **Users:** Stores user account details and hashed passwords.
- **Tasks:** Stores task details associated with individual users.

Each task is associated with a user through a foreign key.

Database migrations are used to manage changes to the database schema.

