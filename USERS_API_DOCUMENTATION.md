# Users API Documentation

## 1. Register User

**Endpoint:** `POST /users/register`
**Description:** Creates a new user account.

**Request Body:**

```json
{
  "name": "Juan Perez",
  "email": "juan@example.com",
  "password": "securePassword123"
}
```

**Response (Success):**

```json
{
  "_id": "675afe...",
  "name": "Juan Perez",
  "email": "juan@example.com",
  "__v": 0
}
```

## 2. Login User

**Endpoint:** `POST /users/login`
**Description:** Authenticates a user and returns a JWT token.

**Request Body:**

```json
{
  "email": "juan@example.com",
  "password": "securePassword123"
}
```

**Response (Success):**

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR...",
  "user": {
    "name": "Juan Pérez",
    "email": "juan@example.com"
  }
}
```
