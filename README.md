# SecureNotes API

A REST API for managing private notes, built with Node.js, Express and SQLite, featuring JWT authentication and security-focused access control.

## About

SecureNotes API is a backend project developed to practice REST API development, authentication, database management and application / product security.

The project also includes a practical demonstration of an **Insecure Direct Object Reference (IDOR)** vulnerability, comparing a vulnerable implementation with a corrected version.

## Features

- User registration and login.
- Password hashing with bcrypt.
- JWT-based authentication.
- Create, read, update and delete private notes.
- User-specific resource authorization.
- SQL queries using prepared statements.
- Input validation and error handling.
- IDOR vulnerability demonstration and mitigation.

## Technologies

| Technology | Purpose |
|---|---|
| Node.js | JavaScript runtime |
| Express.js | REST API framework |
| SQLite | Relational database |
| better-sqlite3 | SQLite integration |
| bcrypt | Password hashing |
| JSON Web Token | Authentication |
| dotenv | Environment configuration |

## Getting Started

### Requirements

- Node.js
- npm
- Git

### Installation

Clone the repository:

```bash
git clone https://github.com/5k3tty/securenotes-api.git
cd securenotes-api
```

Install dependencies:

```bash
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```env
JWT_SECRET=your_long_random_secret
JWT_EXPIRES_IN=1h
```

Never commit your `.env` file or expose your JWT secret.

### Running the API

```bash
npm run dev
```

The API will run at:

```text
http://localhost:3000
```

Health check:

```http
GET /health
```

## API Endpoints

All note endpoints require JWT authentication through the `Authorization` header:

```http
Authorization: Bearer YOUR_TOKEN
```

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Register a user |
| POST | `/auth/login` | Authenticate a user |

### Notes

| Method | Endpoint | Description |
|---|---|---|
| POST | `/notes` | Create a note |
| GET | `/notes` | List the authenticated user's notes |
| GET | `/notes/:id` | Retrieve a specific note |
| PUT | `/notes/:id` | Update a note |
| DELETE | `/notes/:id` | Delete a note |

### Example: Create a Note

```json
{
  "title": "My private note",
  "content": "This is private content."
}
```

### Example: Login

```json
{
  "username": "your_username",
  "password": "your_password"
}
```

A successful login returns a JWT token that must be used to access protected endpoints.

## Security

Security is an important part of this project.

The implementation includes:

- **Password hashing:** passwords are hashed using bcrypt before being stored.
- **JWT authentication:** protected routes verify authentication tokens.
- **Prepared statements:** parameterized SQL queries help prevent SQL injection.
- **Ownership validation:** users can only access and modify their own notes.
- **Input validation:** incoming data and note identifiers are validated.

## IDOR Vulnerability Lab

This project includes two Git branches to demonstrate an IDOR vulnerability and its mitigation.

| Branch | Purpose |
|---|---|
| `vulnerable` | Demonstrates an intentionally vulnerable note retrieval endpoint |
| `fixed` | Implements ownership validation to prevent unauthorized access |

### Vulnerability

In the vulnerable implementation, a note could be retrieved using only its ID:

```sql
SELECT * FROM notes WHERE id = ?
```

This allowed an authenticated user to access another user's note by changing the identifier in the request.

### Mitigation

The corrected implementation verifies both the note ID and its owner:

```sql
SELECT * FROM notes
WHERE id = ? AND user_id = ?
```

The authenticated user's ID is obtained from the verified JWT.

This ensures that authentication alone is not enough: users must also be authorized to access the requested resource.

**Important:** The `vulnerable` branch is intended exclusively for controlled local security testing. Do not deploy it publicly.

## Testing

Manual tests were performed to verify:

- User registration and login.
- Valid, invalid, missing and expired authentication tokens.
- Note creation, retrieval, listing, updating and deletion.
- Access restrictions between different users.
- IDOR exploitation and mitigation.
- Input validation and error handling.

## Project Status

Core API functionality and the main security tests have been implemented and manually validated.

## Author

Project created by: 5k3tty 