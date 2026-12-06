# Direct Services Platform — Backend API

REST API backend built with **Node.js (ESM)**, **Express.js**, **MongoDB / Mongoose**, **JWT**, **bcryptjs**, and **Zod** inside `/backend`.

## Structure

- `src/config/` — Environment validation (`env.js`) and MongoDB Atlas connection (`database.js`)
- `src/constants/` — User roles (`userRoles.js`) and booking workflow states (`bookingStatus.js`)
- `src/models/` — 9 Mongoose models (`User`, `WorkerProfile`, `Category`, `Address`, `Booking`, `Review`, `Payment`, `Notification`, `Report`)
- `src/validators/` — Zod schemas for request validation
- `src/middleware/` — JWT auth, RBAC, Zod validation + Mongo sanitization, centralized error handling
- `src/services/` — Auth, Booking lifecycle, and Worker search/profile business logic
- `src/controllers/` — Express route handlers
- `src/routes/` — Versioned `/api/v1/*` route definitions
- `src/scripts/` — CLI scripts (`seedCategories.js`, `createAdmin.js`)
- `tests/` — Automated backend test suite (`node --test`)

## Setup

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```

2. Configure environment:
   ```bash
   cp .env.example .env
   ```
   Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, and `CORS_ORIGIN`.

3. Seed initial categories and create an admin user:
   ```bash
   npm run seed:categories
   npm run create:admin
   ```

4. Run server & tests:
   ```bash
   npm run dev      # development with nodemon
   npm start        # production start
   npm test         # automated tests
   ```
