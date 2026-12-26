# Personal Task Manager API

A RESTful Task Management API built using Node.js, Express.js, and MySQL. It allows users to manage personal tasks, collaborate with other users, upload attachments, receive reminders, and synchronize tasks with Google Calendar.

## Features

### 1. Authentication and Authorization
- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication.
- Email OTP verification.
- Role-based access control.
- Admin-only routes.
- Login rate limiting.

### 2. Task Management
- Create, retrieve, update, and delete tasks.
- Set task priorities: Low, Medium, High.
- Manage task statuses: Pending, Completed.
- Filter tasks by priority, status, and due date.
- Sort tasks.
- Pagination support.
- Soft deletion of tasks.

### 3. Task Collaboration
- Share tasks with other users.
- Support three collaborator roles:
  - Owner
  - Editor
  - Viewer
- Manage collaborator permissions.
- Restrict task operations based on roles.

### 4. Attachment Management
- Upload task attachments.
- Download and delete attachments.
- Validate file types and file sizes.
- Store files using MinIO object storage.

### 5. Google Calendar Integration
- Connect Google Calendar using OAuth 2.0.
- Create calendar events for tasks.
- Update existing calendar events.
- Delete calendar events.
- Encrypt Google OAuth tokens.

### 6. Background Jobs and Notifications
- Schedule task reminders.
- Send reminder emails.
- Generate daily task digest emails.
- Process background jobs using BullMQ.
- Use Redis for job queues.

### 7. Audit Logging
- Track task creation, updates, and deletion.
- Maintain task activity history.
- Record priority and status changes.
- Allow administrators to view all audit logs.
- Allow authorized users to view task-specific audit logs.

### 8. Additional Features
- Redis-based task caching.
- Database transactions.
- Centralized error handling.
- Request validation using Joi.
- API documentation using Swagger.
- Logging using Winston.

---

## Technologies Used

| Technology | Purpose |
|---|---|
| Node.js | Backend runtime |
| Express.js | Web framework |
| MySQL | Relational database |
| Sequelize | ORM |
| JWT | Authentication |
| bcrypt | Password hashing |
| Joi | Request validation |
| Redis | Caching and job queue support |
| BullMQ | Background job processing |
| MinIO | Object storage |
| Google OAuth 2.0 | Google authentication |
| Google Calendar API | Calendar synchronization |
| Nodemailer | Email notifications |
| Jest | Automated testing |
| Supertest | API integration testing |
| Docker | Containerization |
| Swagger | API documentation |
| Winston | Application logging |

---

## Project Structure

```text
Personal_Task_Manager_API/
│
├── config/
├── connections/
├── controllers/
├── middleware/
├── migrations/
├── models/
├── queues/
├── routes/
├── services/
├── tests/
│   ├── unit/
│   └── integration/
├── utils/
├── validations/
├── workers/
│
├── app.js
├── server.js
├── package.json
├── docker-compose.yml
├── .sequelizerc
└── README.md
```

---

## Installation and Setup

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- MySQL
- Redis
- Docker and Docker Compose (for containerized setup)

### 1. Clone the Repository

```bash
git clone git@github.com:kltejasree/personal_task_manager_api.git
```

Navigate to the project directory:

```bash
cd Personal_Task_Manager_API
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the project root.

Configure the following settings according to your environment:

```env
PORT=

DB_HOST=
DB_PORT=
DB_NAME=
DB_USER=
DB_PASSWORD=

JWT_SECRET=

REDIS_URL=

EMAIL_HOST=
EMAIL_PORT=
EMAIL_USER=
EMAIL_PASSWORD=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
GOOGLE_REDIRECT_URI=

TOKEN_ENCRYPTION_KEY=

MINIO_ENDPOINT=
MINIO_PORT=
MINIO_ACCESS_KEY=
MINIO_SECRET_KEY=
MINIO_BUCKET=
```

Use the actual environment variable names defined in your application configuration.

**Important:** Never commit `.env` files, passwords, API credentials, or encryption keys to GitHub.

### 4. Database Setup

Create your MySQL database and configure the database credentials.

Run Sequelize migrations:

```bash
npx sequelize-cli db:migrate
```

### 5. Start the Application

Development mode:

```bash
npm run dev
```

Production mode:

```bash
npm start
```

The API will run on the configured port.

---

## Docker Setup

The project supports Docker Compose for running its services.

Start the containers:

```bash
docker compose up --build
```

Stop the containers:

```bash
docker compose down
```

The project uses the following services:

- API server
- Background worker
- MySQL
- Redis
- MinIO

---

## API Endpoints

Base URL:

```text
http://localhost:3000
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/otp` | Verify email OTP |
| POST | `/auth/login` | Login |
| GET | `/auth/google` | Start Google OAuth |
| GET | `/auth/google/callback` | Google OAuth callback |
| GET | `/auth/google/token` | Retrieve Google connection details |
| DELETE | `/auth/google` | Disconnect Google Calendar |

### Tasks

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks` | Create a task |
| GET | `/tasks` | Retrieve all accessible tasks |
| GET | `/tasks/:id` | Retrieve a particular task |
| PUT | `/tasks/:id` | Update a task |
| DELETE | `/tasks/:id` | Delete a task |

### Collaborators

| Method | Endpoint | Description |
|---|---|---|
| POST | `/tasks/:taskId/collaborators` | Add a collaborator |
| GET | `/tasks/:taskId/collaborators` | Get collaborators |
| DELETE | `/tasks/:taskId/collaborators/:collaboratorId` | Remove a collaborator |

### Attachments

The attachment routes support uploading, listing, downloading, and deleting task attachments.

### Audit Logs

| Method | Endpoint | Description |
|---|---|---|
| GET | `/audit-logs` | Retrieve all audit logs (Admin only) |
| GET | `/:taskId/audit-logs` | Retrieve task-specific audit logs |

All protected endpoints require a valid JWT Bearer token.

Example:

```text
Authorization: Bearer <your_jwt_token>
```

---

## API Documentation

Swagger documentation is available at:

```text
http://localhost:3000/api-docs
```

Use Swagger UI to explore API endpoints, request parameters, and response formats.

---

## Automated Testing

The project uses Jest and Supertest for automated testing.

Testing includes:

### Unit Testing
- Authentication validation.
- Task validation.
- Google Calendar service.
- Background worker.
- Reminder scheduling.
- Daily digest service.
- Audit log service.
- Audit log controller.

### Integration Testing
- Authentication APIs.
- Task CRUD operations.
- Collaborator management.
- Attachment management.
- Google OAuth integration.

### Run Tests

Run the complete test suite:

```bash
npm test -- --runInBand
```

Run a specific test file:

```bash
npm test -- --runInBand tests/integration/task.test.js
```

Generate code coverage:

```bash
npm test -- --runInBand --coverage
```

Tests use a separate test environment and database to avoid affecting development data.

---

## Background Worker

The application uses BullMQ and Redis to process asynchronous jobs.

The worker handles:

- Task reminder emails.
- Daily task digest emails.
- Google Calendar event creation.
- Google Calendar event updates.
- Google Calendar event deletion.

Start the worker separately when running without Docker:

```bash
npm run worker
```

---

## Security

Security measures implemented in this project include:

- Password hashing using bcrypt.
- JWT authentication.
- Role-based authorization.
- Joi request validation.
- Login rate limiting.
- OAuth state validation.
- Encryption of Google OAuth tokens.
- File type and size validation.
- Restricted collaborator permissions.
- Environment-based configuration.

---

## License

This project is developed for learning and development purposes.