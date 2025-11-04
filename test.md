# API Testing Guide - Postman

This document provides step-by-step instructions for testing all API endpoints using Postman.

## Table of Contents

1. [Prerequisites](#prerequisites)
2. [Postman Setup](#postman-setup)
3. [Postman Environment Variables](#postman-environment-variables)
4. [Testing Public Endpoints](#testing-public-endpoints)
5. [Testing Authenticated Endpoints](#testing-authenticated-endpoints)
6. [Common Issues](#common-issues)

---

## Prerequisites

1. **Server Running**: Ensure the Node.js server is running on `http://localhost:3000` (or your configured PORT)
2. **Database Ready**: PostgreSQL database should be running and accessible
3. **Postman Installed**: Download and install [Postman](https://www.postman.com/downloads/)

---

## Postman Setup

### 1. Create a New Collection

1. Open Postman
2. Click **"New"** → **"Collection"**
3. Name it: `Factor Assessment API`
4. Click **"Create"**

### 2. Create Environment Variables (Optional but Recommended)

1. Click the **"Environments"** tab (top left)
2. Click **"+"** to create a new environment
3. Name it: `Factor Assessment Local`
4. Add the following variables:

| Variable | Initial Value | Current Value |
|----------|---------------|---------------|
| `base_url` | `http://localhost:3000` | `http://localhost:3000` |
| `auth_token` | (leave empty) | (leave empty) |

5. Click **"Save"**
6. Select this environment from the dropdown (top right)

---

## Postman Environment Variables

### Using Environment Variables

Throughout this guide, we'll use `{{base_url}}` and `{{auth_token}}` variables. If you've set up the environment, these will automatically be replaced.

**Example:**
- Instead of: `http://localhost:3000/register`
- Use: `{{base_url}}/register`

---

## Testing Public Endpoints

### 1. Health Check

**Purpose:** Verify the server is running

**Request:**
- **Method:** `GET`
- **URL:** `{{base_url}}/health`
- **Headers:** None required

**Steps:**
1. Create a new request in your collection
2. Set method to `GET`
3. Enter URL: `{{base_url}}/health`
4. Click **"Send"**

**Expected Response (200 OK):**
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

---

### 2. Register a New User

**Purpose:** Create a new user account

**Request:**
- **Method:** `POST`
- **URL:** `{{base_url}}/register`
- **Headers:**
  - `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "email": "testuser@example.com",
  "password": "Test123456",
  "name": "Test User"
}
```

**Steps:**
1. Create a new request named `Register User`
2. Set method to `POST`
3. Enter URL: `{{base_url}}/register`
4. Go to **"Headers"** tab
   - Add: `Content-Type: application/json`
5. Go to **"Body"** tab
   - Select **"raw"**
   - Select **"JSON"** from dropdown
   - Paste the JSON body above
6. Click **"Send"**

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "testuser@example.com",
      "name": "Test User"
    }
  }
}
```

**⚠️ Important:** 
- Copy the `token` from the response
- Save it to your environment variable `auth_token` for authenticated requests
- Or manually copy it for the Authorization header

**To save token automatically:**
1. After sending the request, go to **"Tests"** tab
2. Add this script:
```javascript
if (pm.response.code === 201) {
    const jsonData = pm.response.json();
    if (jsonData.data && jsonData.data.token) {
        pm.environment.set("auth_token", jsonData.data.token);
        console.log("Token saved to environment variable");
    }
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    {
      "field": "email",
      "message": "Please provide a valid email address",
      "value": "invalid-email"
    },
    {
      "field": "password",
      "message": "Password must be at least 6 characters long",
      "value": "123"
    }
  ]
}
```

---

### 3. Login User

**Purpose:** Authenticate and get JWT token

**Request:**
- **Method:** `POST`
- **URL:** `{{base_url}}/login`
- **Headers:**
  - `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "email": "testuser@example.com",
  "password": "Test123456"
}
```

**Steps:**
1. Create a new request named `Login User`
2. Set method to `POST`
3. Enter URL: `{{base_url}}/login`
4. Go to **"Headers"** tab
   - Add: `Content-Type: application/json`
5. Go to **"Body"** tab
   - Select **"raw"**
   - Select **"JSON"**
   - Paste the JSON body above
6. Click **"Send"`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "user": {
      "id": 1,
      "email": "testuser@example.com",
      "name": "Test User"
    }
  }
}
```

**⚠️ Important:** 
- Copy the `token` from response
- Save it to `auth_token` environment variable (use the same test script as Register)

**Authentication Errors (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid email or password"
}
```

---

### 4. Submit Form (Create Unclaimed Lead)

**Purpose:** Submit a form to create an unclaimed lead

**Request:**
- **Method:** `POST`
- **URL:** `{{base_url}}/submit`
- **Headers:**
  - `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "name": "John Doe",
  "email": "john.doe@example.com",
  "phone_number": "1234567890",
  "course_interest": "jee, aims, neet, ca"
}
```

**Steps:**
1. Create a new request named `Submit Form`
2. Set method to `POST`
3. Enter URL: `{{base_url}}/submit`
4. Go to **"Headers"** tab
   - Add: `Content-Type: application/json`
5. Go to **"Body"** tab
   - Select **"raw"**
   - Select **"JSON"**
   - Paste the JSON body above
6. Click **"Send"**

**Expected Response (201 Created):**
```json
{
  "success": true,
  "message": "Form submitted successfully",
  "data": {
    "lead": {
      "id": 1,
      "client_name": "John Doe",
      "client_email": "john.doe@example.com",
      "phone_number": "1234567890",
      "course_interest": "jee, aims, neet, ca"
    }
  }
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    {
      "field": "phone_number",
      "message": "Please provide a valid phone number",
      "value": "123"
    }
  ]
}
```

---

## Testing Authenticated Endpoints

All authenticated endpoints require a JWT token in the Authorization header.

### Setting Authorization Header

For each authenticated request:
1. Go to **"Headers"** tab
2. Add header:
   - **Key:** `Authorization`
   - **Value:** `Bearer {{auth_token}}`

Or use Postman's built-in auth:
1. Go to **"Authorization"** tab
2. Select **"Type: Bearer Token"**
3. Enter token: `{{auth_token}}`

---

### 5. Get All Unclaimed Leads

**Purpose:** Get all leads that haven't been claimed yet

**Request:**
- **Method:** `GET`
- **URL:** `{{base_url}}/leads`
- **Headers:**
  - `Authorization: Bearer {{auth_token}}`

**Steps:**
1. Create a new request named `Get Unclaimed Leads`
2. Set method to `GET`
3. Enter URL: `{{base_url}}/leads`
4. Go to **"Authorization"** tab
   - Select **"Type: Bearer Token"**
   - Enter token: `{{auth_token}}`
5. Click **"Send"**

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Unclaimed leads retrieved successfully",
  "data": {
    "count": 2,
    "leads": [
      {
        "id": 1,
        "client_name": "John Doe",
        "client_email": "john.doe@example.com",
        "phone_number": "1234567890",
        "course_interest": "jee, aims, neet, ca",
        "created_at": "2024-01-01T00:00:00.000Z"
      },
      {
        "id": 2,
        "client_name": "Jane Smith",
        "client_email": "jane.smith@example.com",
        "phone_number": "9876543210",
        "course_interest": "jee, neet",
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

**Empty Response (200 OK):**
```json
{
  "success": true,
  "message": "Unclaimed leads retrieved successfully",
  "data": {
    "count": 0,
    "leads": []
  }
}
```

**Authentication Errors (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Access token required"
}
```

**Invalid Token (401 Unauthorized):**
```json
{
  "success": false,
  "error": "Invalid or expired token"
}
```

---

### 6. Get My Leads (Claimed Leads)

**Purpose:** Get all leads claimed by the logged-in user

**Request:**
- **Method:** `GET`
- **URL:** `{{base_url}}/my-leads`
- **Headers:**
  - `Authorization: Bearer {{auth_token}}`

**Steps:**
1. Create a new request named `Get My Leads`
2. Set method to `GET`
3. Enter URL: `{{base_url}}/my-leads`
4. Go to **"Authorization"** tab
   - Select **"Type: Bearer Token"**
   - Enter token: `{{auth_token}}`
5. Click **"Send"`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Your leads retrieved successfully",
  "data": {
    "count": 1,
    "leads": [
      {
        "id": 1,
        "client_name": "John Doe",
        "client_email": "john.doe@example.com",
        "phone_number": "1234567890",
        "course_interest": "jee, aims, neet, ca",
        "created_at": "2024-01-01T00:00:00.000Z"
      }
    ]
  }
}
```

**Empty Response (200 OK):**
```json
{
  "success": true,
  "message": "Your leads retrieved successfully",
  "data": {
    "count": 0,
    "leads": []
  }
}
```

---

### 7. Claim a Lead

**Purpose:** Claim an unclaimed lead (assign it to logged-in user)

**Request:**
- **Method:** `POST`
- **URL:** `{{base_url}}/claim`
- **Headers:**
  - `Authorization: Bearer {{auth_token}}`
  - `Content-Type: application/json`
- **Body (raw JSON):**
```json
{
  "lead_id": 1
}
```

**Steps:**
1. Create a new request named `Claim Lead`
2. Set method to `POST`
3. Enter URL: `{{base_url}}/claim`
4. Go to **"Authorization"** tab
   - Select **"Type: Bearer Token"**
   - Enter token: `{{auth_token}}`
5. Go to **"Headers"** tab
   - Add: `Content-Type: application/json`
6. Go to **"Body"** tab
   - Select **"raw"**
   - Select **"JSON"**
   - Paste the JSON body above (use a lead_id from unclaimed leads)
7. Click **"Send"`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Lead claimed successfully",
  "data": {
    "lead": {
      "id": 1,
      "client_name": "John Doe",
      "client_email": "john.doe@example.com",
      "phone_number": "1234567890",
      "course_interest": "jee, aims, neet, ca",
      "user_id": 1,
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

**Lead Not Found (404 Not Found):**
```json
{
  "success": false,
  "error": "Lead not found"
}
```

**Lead Already Claimed (400 Bad Request):**
```json
{
  "success": false,
  "error": "Lead is already claimed"
}
```

**Validation Errors (400 Bad Request):**
```json
{
  "success": false,
  "error": "Validation failed",
  "errors": [
    {
      "field": "lead_id",
      "message": "lead_id must be a valid positive integer",
      "value": "invalid"
    }
  ]
}
```

---

### 8. Get User Profile (Optional)

**Purpose:** Get current authenticated user's profile

**Request:**
- **Method:** `GET`
- **URL:** `{{base_url}}/api/auth/profile`
- **Headers:**
  - `Authorization: Bearer {{auth_token}}`

**Steps:**
1. Create a new request named `Get Profile`
2. Set method to `GET`
3. Enter URL: `{{base_url}}/api/auth/profile`
4. Go to **"Authorization"** tab
   - Select **"Type: Bearer Token"**
   - Enter token: `{{auth_token}}`
5. Click **"Send"`

**Expected Response (200 OK):**
```json
{
  "success": true,
  "message": "Profile retrieved successfully",
  "data": {
    "user": {
      "id": 1,
      "email": "testuser@example.com",
      "name": "Test User",
      "created_at": "2024-01-01T00:00:00.000Z"
    }
  }
}
```

---

## Complete Testing Flow

### Recommended Testing Sequence

1. **Health Check** → Verify server is running
2. **Register User** → Create a test user account
3. **Login User** → Get authentication token (save to `auth_token`)
4. **Submit Form** → Create an unclaimed lead (repeat 2-3 times)
5. **Get Unclaimed Leads** → Verify the leads appear
6. **Claim Lead** → Claim one of the unclaimed leads
7. **Get My Leads** → Verify the claimed lead appears in your leads
8. **Get Unclaimed Leads Again** → Verify claimed lead is no longer in the list

---

## Testing Scenarios

### Scenario 1: Complete Lead Management Flow

1. **Register User A**
   - Save token as `auth_token_user_a`

2. **Submit Form** (as anonymous user)
   - Create 3 unclaimed leads

3. **Login User A**
   - Update `auth_token` with User A's token

4. **Get Unclaimed Leads**
   - Should see 3 leads

5. **Claim Lead 1**
   - Claim lead with id 1

6. **Get My Leads**
   - Should see 1 lead (the one you claimed)

7. **Get Unclaimed Leads**
   - Should see 2 leads (one was claimed)

---

### Scenario 2: Multiple Users

1. **Register User A** → Save token
2. **Register User B** → Save token separately
3. **Submit Form** → Create 2 unclaimed leads
4. **Login User A** → Claim lead 1
5. **Login User B** → Claim lead 2
6. **Get My Leads (User A)** → Should see only lead 1
7. **Get My Leads (User B)** → Should see only lead 2
8. **Get Unclaimed Leads** → Should see 0 leads

---

### Scenario 3: Error Handling

#### Test Invalid Token
- Use an invalid token: `Bearer invalid_token_123`
- Expected: 401 Unauthorized

#### Test Missing Token
- Remove Authorization header
- Expected: 401 Unauthorized - "Access token required"

#### Test Expired Token
- Use an old/expired token
- Expected: 401 Unauthorized - "Invalid or expired token"

#### Test Validation Errors
- Register with invalid email: `"email": "not-an-email"`
- Expected: 400 Bad Request with validation errors

#### Test Duplicate Registration
- Register same email twice
- Expected: 400 Bad Request - "User already exists with this email"

#### Test Claiming Already Claimed Lead
- Claim a lead that's already claimed
- Expected: 400 Bad Request - "Lead is already claimed"

#### Test Claiming Non-existent Lead
- Claim lead with id: 99999
- Expected: 404 Not Found - "Lead not found"

---

## Common Issues

### Issue 1: "Cannot connect to server"

**Solution:**
- Verify server is running: `npm start` or `npm run dev`
- Check the PORT in your .env file
- Verify base_url in Postman matches server URL

### Issue 2: "401 Unauthorized" on authenticated endpoints

**Solution:**
- Verify token is saved in `auth_token` environment variable
- Check token format: `Bearer <token>` (include space)
- Token might be expired - login again to get new token
- Verify token is copied correctly (no extra spaces)

### Issue 3: "Database connection error"

**Solution:**
- Verify PostgreSQL is running
- Check database credentials in .env file
- Verify database exists: `CREATE DATABASE factor_assessment;`

### Issue 4: "Validation failed" errors

**Solution:**
- Check required fields are provided
- Verify email format is valid
- Password must be at least 6 characters with uppercase, lowercase, and number
- Phone number format must be valid

### Issue 5: Rate limiting errors

**Solution:**
- You've exceeded rate limits (5 auth requests per 15 min, 100 general requests per 15 min)
- Wait for the rate limit window to reset
- Or modify rate limit settings in .env file for testing

---

## Postman Collection Import

You can create a Postman Collection JSON file to import all requests at once. Here's a basic structure:

```json
{
  "info": {
    "name": "Factor Assessment API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Health Check",
      "request": {
        "method": "GET",
        "header": [],
        "url": {
          "raw": "{{base_url}}/health",
          "host": ["{{base_url}}"],
          "path": ["health"]
        }
      }
    }
    // ... add other requests
  ],
  "variable": [
    {
      "key": "base_url",
      "value": "http://localhost:3000"
    },
    {
      "key": "auth_token",
      "value": ""
    }
  ]
}
```

---

## Tips for Efficient Testing

1. **Use Environment Variables**: Set up base_url and auth_token to avoid repetitive typing
2. **Save Token Automatically**: Use the test script to automatically save token after login
3. **Create Test Scripts**: Use Postman's "Tests" tab to validate responses
4. **Use Pre-request Scripts**: Set common headers automatically
5. **Organize Requests**: Group related requests in folders
6. **Use Examples**: Save example responses for documentation
7. **Export Collection**: Save your collection to share with team

---

## Response Status Codes

- **200 OK**: Request successful
- **201 Created**: Resource created successfully
- **400 Bad Request**: Validation error or bad input
- **401 Unauthorized**: Authentication required or failed
- **403 Forbidden**: Authorization failed
- **404 Not Found**: Resource not found
- **429 Too Many Requests**: Rate limit exceeded
- **500 Internal Server Error**: Server error

---

## Additional Resources

- [Postman Documentation](https://learning.postman.com/docs/)
- [JWT.io](https://jwt.io/) - Decode and verify JWT tokens
- [HTTP Status Codes](https://developer.mozilla.org/en-US/docs/Web/HTTP/Status)

---

**Last Updated:** January 2024



