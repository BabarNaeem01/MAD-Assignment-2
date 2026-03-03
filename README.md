# Assignment 2 - Backend Documentation

This repository contains the backend component for Assignment 2. The backend is built using Node.js, Express, and is integrated with Drizzle ORM for database management.

## Project Structure

- **`server/index.ts`**: The main entry point for the Express server. Handles CORS, body parsing, request logging, and error handling.
- **`server/routes.ts`**: Defines the API routes and creates the HTTP server.
- **`server/storage.ts`**: Implements the storage interface (`IStorage`). Currently uses an in-memory storage (`MemStorage`) for development, which provides asynchronous CRUD operations for the application.
- **`shared/schema.ts`**: Defines the database schema using Drizzle ORM and Zod schemas for type-safe data access and validation.

## Database Schema

The system uses Drizzle ORM for database definitions. Below is the Entity-Relationship (ER) diagram representing the data structure.

```mermaid
erDiagram
    USERS {
        varchar id PK "default gen_random_uuid()"
        text username "not null, unique"
        text password "not null"
    }
```

## Storage Interface Operations

The backend implements a data access layer through the `IStorage` interface, separating route logic from database operations:

- `getUser(id: string)`: Retrieves a user by their unique identifier.
- `getUserByUsername(username: string)`: Retrieves a user by their username string.
- `createUser(user: InsertUser)`: Adds a new user to the storage.

## Getting Started

### Prerequisites
- Node.js (v18 or newer recommended)
- npm

### Installation

1. Install backend dependencies:
   ```bash
   npm install
   ```

### Development

To start the backend server in development mode, run:
```bash
npm run server:dev
```
The Express server will start on port 5000 (unless overridden by the `PORT` environment variable) and listen on `0.0.0.0`.

### Database Schema Push

To push the Drizzle schema to a configured database (requires valid `DATABASE_URL` setup using `drizzle-kit`):
```bash
npm run db:push
```

### Production Build

To build and run the server for production:
```bash
npm run server:build
npm run server:prod
```
