# Factor Assessment - Node.js Application

A production-ready Node.js application built with Express, PostgreSQL, and JWT authentication. Implements industry best practices for security, error handling, validation, and code organization.

## Features

- **Express.js** web framework
- **PostgreSQL** database integration with connection pooling
- **JWT-based** authentication and authorization
- **Input validation** using express-validator
- **Security middleware** (Helmet, CORS, Rate Limiting)
- **Centralized error handling** with custom error classes
- **Request logging** with Morgan
- **Graceful shutdown** handling
- **Environment variable validation**
- **Consistent API response format**
- **Async error handling** wrapper

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- npm or yarn

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env
```

Edit `.env` file with your database credentials and JWT secret. Make sure `JWT_SECRET` is at least 32 characters long.

3. **Create PostgreSQL database:**
```sql
CREATE DATABASE factor_assessment;
```

4. **Start the server:**
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## API Endpoints

### Public Routes

#### `POST /register` - Register a new user
- **Validation:** Email format, password strength (min 6 chars, uppercase, lowercase, number)
- **Rate Limit:** 5 requests per 15 minutes
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123",
    "name": "John Doe"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "User registered successfully",
    "data": {
      "token": "jwt_token_here",
      "user": {
        "id": 1,
        "email": "user@example.com",
        "name": "John Doe"
      }
    }
  }
  ```

#### `POST /login` - Login user
- **Validation:** Email format, password required
- **Rate Limit:** 5 requests per 15 minutes
- **Request Body:**
  ```json
  {
    "email": "user@example.com",
    "password": "Password123"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Login successful",
    "data": {
      "token": "jwt_token_here",
      "user": {
        "id": 1,
        "email": "user@example.com",
        "name": "John Doe"
      }
    }
  }
  ```

#### `POST /submit` - Submit a form (create unclaimed lead)
- **Validation:** Name, email, phone number format
- **Rate Limit:** 100 requests per 15 minutes
- **Request Body:**
  ```json
  {
    "name": "abc",
    "email": "abc@gmail.com",
    "phone_number": "1234567896",
    "course_interest": "jee, aims, neet, ca"
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Form submitted successfully",
    "data": {
      "lead": {
        "id": 1,
        "client_name": "abc",
        "client_email": "abc@gmail.com",
        "phone_number": "1234567896",
        "course_interest": "jee, aims, neet, ca"
      }
    }
  }
  ```

### Authenticated Routes

All authenticated routes require the `Authorization` header:
```
Authorization: Bearer <jwt_token>
```

#### `GET /leads` - Get all unclaimed leads
- **Authentication:** Required
- **Description:** Returns all leads where `user_id IS NULL`
- **Response:**
  ```json
  {
    "success": true,
    "message": "Unclaimed leads retrieved successfully",
    "data": {
      "count": 2,
      "leads": [
        {
          "id": 1,
          "client_name": "abc",
          "client_email": "abc@gmail.com",
          "phone_number": "1234567896",
          "course_interest": "jee, aims, neet, ca",
          "created_at": "2024-01-01T00:00:00.000Z"
        }
      ]
    }
  }
  ```

#### `GET /my-leads` - Get all claimed leads for logged in user
- **Authentication:** Required
- **Description:** Returns all leads where `user_id = current logged in user`
- **Response:**
  ```json
  {
    "success": true,
    "message": "Your leads retrieved successfully",
    "data": {
      "count": 1,
      "leads": [
        {
          "id": 1,
          "client_name": "abc",
          "client_email": "abc@gmail.com",
          "phone_number": "1234567896",
          "course_interest": "jee, aims, neet, ca",
          "created_at": "2024-01-01T00:00:00.000Z"
        }
      ]
    }
  }
  ```

#### `POST /claim` - Claim a lead
- **Authentication:** Required
- **Validation:** `lead_id` required and must be a positive integer
- **Description:** Updates lead's `user_id` to logged in user's ID (automatically fetched from JWT)
- **Request Body:**
  ```json
  {
    "lead_id": 1
  }
  ```
- **Response:**
  ```json
  {
    "success": true,
    "message": "Lead claimed successfully",
    "data": {
      "lead": {
        "id": 1,
        "client_name": "abc",
        "client_email": "abc@gmail.com",
        "phone_number": "1234567896",
        "course_interest": "jee, aims, neet, ca",
        "user_id": 1,
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    }
  }
  ```

#### `GET /api/auth/profile` - Get current user profile
- **Authentication:** Required
- **Response:**
  ```json
  {
    "success": true,
    "message": "Profile retrieved successfully",
    "data": {
      "user": {
        "id": 1,
        "email": "user@example.com",
        "name": "John Doe",
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    }
  }
  ```

### Other Routes

#### `GET /health` - Health check
- **Response:**
  ```json
  {
    "success": true,
    "message": "Server is running",
    "data": {
      "status": "OK",
      "timestamp": "2024-01-01T00:00:00.000Z",
      "uptime": 1234.567
    }
  }
  ```

## Project Structure

```
factor-assessment/
├── config/
│   ├── db.js              # Database configuration and connection pool
│   └── env.js             # Environment variables validation and config
├── controllers/
│   ├── authController.js  # Authentication logic (register, login, profile)
│   └── leadController.js   # Lead management logic (submit, get, claim)
├── middleware/
│   ├── asyncHandler.js    # Wrapper to catch async errors
│   ├── auth.js            # JWT authentication middleware
│   ├── errorHandler.js    # Centralized error handling middleware
│   ├── security.js        # Security middleware (helmet, CORS, rate limiting)
│   └── validation.js      # Validation error handler
├── models/
│   ├── lead.js            # Lead database operations
│   └── user.js            # User database operations
├── routes/
│   ├── auth.js            # Authentication routes
│   └── lead.js            # Lead routes
├── utils/
│   ├── errors.js          # Custom error classes
│   └── response.js        # Consistent API response utilities
├── validators/
│   ├── authValidator.js   # Authentication input validators
│   └── leadValidator.js   # Lead input validators
├── server.js              # Main application entry point
├── .env.example           # Environment variables template
├── .gitignore             # Git ignore file
├── package.json           # Dependencies and scripts
└── README.md              # This file
```

## Database Schema

### Users Table
```sql
CREATE TABLE users (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255),
  email VARCHAR(255) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Leads Table
```sql
CREATE TABLE leads (
  id SERIAL PRIMARY KEY,
  client_name VARCHAR(255) NOT NULL,
  client_email VARCHAR(255) NOT NULL,
  phone_number VARCHAR(20) NOT NULL,
  course_interest TEXT,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Relationships:**
- One user can have multiple leads (1-to-many)
- One lead belongs to one user (when claimed)
- `user_id` is nullable for unclaimed leads

## Environment Variables

### Required Variables

- `DB_USER` - PostgreSQL database user
- `DB_HOST` - PostgreSQL host address
- `DB_NAME` - Database name
- `DB_PASSWORD` - Database password
- `JWT_SECRET` - Secret key for JWT tokens (minimum 32 characters recommended)

### Optional Variables

- `PORT` - Server port (default: 3000)
- `NODE_ENV` - Environment mode: `development` or `production` (default: development)
- `DB_PORT` - PostgreSQL port (default: 5432)
- `JWT_EXPIRES_IN` - Token expiration time (default: 7d)
- `CORS_ORIGIN` - CORS allowed origins, comma-separated (default: *)
- `RATE_LIMIT_WINDOW_MS` - Rate limit window in milliseconds (default: 900000 = 15 minutes)
- `RATE_LIMIT_MAX` - Max requests per window (default: 100)
- `AUTH_RATE_LIMIT_WINDOW_MS` - Auth rate limit window (default: 900000 = 15 minutes)
- `AUTH_RATE_LIMIT_MAX` - Max auth requests per window (default: 5)

## Security Features

1. **Helmet.js** - Sets various HTTP headers for security
2. **CORS** - Configurable Cross-Origin Resource Sharing
3. **Rate Limiting** - Prevents brute force attacks
   - General: 100 requests per 15 minutes
   - Authentication: 5 requests per 15 minutes
4. **JWT Authentication** - Secure token-based authentication
5. **Password Hashing** - Bcrypt for password security
6. **Input Validation** - Comprehensive request validation
7. **SQL Injection Protection** - Parameterized queries with pg library
8. **Environment Variable Validation** - Validates required env vars on startup

## Error Handling

The application uses custom error classes for consistent error handling:

- `ValidationError` (400) - Input validation errors
- `AuthenticationError` (401) - Authentication failures
- `AuthorizationError` (403) - Authorization failures
- `NotFoundError` (404) - Resource not found
- `DatabaseError` (500) - Database operation errors
- `AppError` - Base error class

All errors return a consistent format:
```json
{
  "success": false,
  "error": "Error message",
  "errors": [] // Optional: detailed validation errors
}
```

## Best Practices Implemented

✅ **Separation of Concerns** - Controllers, Models, Routes, Middleware  
✅ **Input Validation** - express-validator with custom validators  
✅ **Error Handling** - Centralized error handler with custom error classes  
✅ **Security** - Helmet, CORS, Rate Limiting, JWT, Password Hashing  
✅ **Logging** - Morgan for HTTP request logging  
✅ **Environment Configuration** - Validated environment variables  
✅ **Database Pooling** - PostgreSQL connection pooling with timeouts  
✅ **Async Error Handling** - Async handler wrapper  
✅ **Graceful Shutdown** - Handles SIGTERM, SIGINT, unhandled rejections  
✅ **Consistent API Responses** - Standardized success/error response format  
✅ **Code Organization** - Modular structure with clear separation  

## Development

### Running in Development Mode

```bash
npm run dev
```

This uses `nodemon` for automatic server restart on file changes.

### Code Style

- Use async/await for asynchronous operations
- Use try-catch blocks wrapped with asyncHandler middleware
- Follow RESTful API conventions
- Use descriptive variable and function names

## Troubleshooting

### Database Connection Issues

1. Ensure PostgreSQL is running
2. Verify database credentials in `.env`
3. Check database exists: `CREATE DATABASE factor_assessment;`
4. Verify network connectivity to database server

### Authentication Issues

1. Ensure `JWT_SECRET` is set and at least 32 characters long
2. Check token expiration time
3. Verify token is sent in `Authorization: Bearer <token>` header format

### Validation Errors

Check the `errors` array in error responses for detailed field-level validation errors.

## License

ISC

