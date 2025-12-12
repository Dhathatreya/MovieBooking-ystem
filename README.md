# Ticket Booking System Backend

Production-ready backend for a ticket booking system with concurrency handling.

## Tech Stack
- **Runtime**: Node.js (v20+)
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma (v5.7.0)
- **Language**: TypeScript

## Setup

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   # Update DATABASE_URL if needed
   ```

3. **Database Setup**
   Ensure Docker is running, then:
   ```bash
   docker-compose up -d db
   npx prisma migrate dev --name init
   ```
   *Note: Migration includes seeding sample data (The Lion King show).*

4. **Run Application**
   ```bash
   npm run dev
   ```

## Testing Concurrency

A Stress Test script is provided to demonstrate race condition handling.

1. Ensure server is running (`npm run dev`)
2. Run the script:
   ```bash
   npx ts-node scripts/stress_test.ts
   ```
   
   **Expected Output**:
   - Creates a new Show.
   - Fires 10 concurrent booking requests for the SAME seat.
   - **Result**: 1 Success (201), 9 Conflicts (409) or Failures.

## API Documentation
See `openapi.yaml` for the Swagger specification.

### Endpoints
- `GET /shows` - List shows
- `GET /shows/:id/seats` - View seats
- `POST /shows/:id/book` - Book seats (Atomic & Concurrent safe)

## Frontend Setup

The frontend is a React + TypeScript application located in the rontend/ directory.

1. **Navigate to Frontend Directory**
   `ash
   cd frontend
   `

2. **Install Dependencies**
   `ash
   npm install
   `

3. **Run Development Server**
   `ash
   npm run dev
   `
   The app will run at http://localhost:5173.

### Features
- **User View**: Browse shows, select seats visually, and book tickets.
- **Admin View**: Log in as an admin to create new shows and view dashboard stats.
- **Booking Flow**: Handles concurrency, optimistic UI updates, and polling for confirmation.

### Visual Walkthrough
1. **Register**: /register - toggling 'Admin' creates an admin user.
2. **Dashboard** (Admin): /admin - Create a show (e.g. 'Concert', tomorrow, 50 seats).
3. **Home** (User): List of shows.
4. **Booking**: Select seats on the grid -> Book -> Wait for confirmation.

