# Direct Services Platform — Backend API

Production-oriented Node.js (ESM) + Express + MongoDB backend inside `/backend` for the Direct Services Platform.

> **Frontend Integration Note**: Frontend integration will be implemented in **TASK 06**. The React frontend remains unchanged in this task.

## Folder Structure

```text
backend/
├── src/
│   ├── config/        # Environment validation (env.js) & MongoDB connection (database.js)
│   ├── constants/     # User roles, verification statuses & booking transitions
│   ├── controllers/   # Express route handlers
│   ├── middleware/    # JWT auth, RBAC, Zod validation + NoSQL sanitization, error handling
│   ├── models/        # Mongoose schemas (User, WorkerProfile, Category, Address, Booking,
│   │                  # BookingSlotReservation, Review, Payment, Notification, Report)
│   ├── routes/        # Versioned /api/v1/* endpoints
│   ├── scripts/       # seedCategories.js & createAdmin.js
│   ├── services/      # Auth, Booking lifecycle & Worker discovery services
│   ├── utils/         # ApiError, ApiResponse, asyncHandler, JWT helpers
│   ├── validators/    # Zod request schemas
│   ├── app.js         # Express app & middleware pipeline
│   └── server.js      # HTTP server & DB bootstrap
├── tests/             # Automated unit & MongoDB Memory Server integration tests
├── .env.example
├── .gitignore
├── package.json
└── README.md
```

## Technologies

Node.js (ESM), Express.js, Mongoose, MongoDB, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, `zod`, `helmet`, `cors`, `express-rate-limit`, `morgan`, `cookie-parser`, `dotenv`, `nodemon`, `supertest`, `mongodb-memory-server`.

## Setup & MongoDB Configuration

1. Install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure `backend/.env` (copy from `.env.example`):
   ```bash
   cp .env.example .env
   ```
   Set `MONGODB_URI`, `JWT_ACCESS_SECRET`, `JWT_REFRESH_SECRET`, `FRONTEND_URL`, and `COOKIE_SECURE`.
3. Seed initial 12 categories and create an admin user:
   ```bash
   npm run seed:categories
   npm run create:admin
   ```

## Authentication Flow & Role Permissions

- **Public**: `POST /api/v1/auth/register` (`customer` or `worker` only; `admin` blocked), `POST /api/v1/auth/login`, `POST /api/v1/auth/refresh` (reads HttpOnly `refreshToken` cookie or body fallback and rotates token), `GET /api/v1/workers`, `GET /api/v1/workers/:id`, `GET /api/v1/workers/:id/reviews`, `GET /api/v1/categories`, `GET /api/v1/categories/:id`, `GET /api/v1/health`.
- **Authenticated**: `POST /api/v1/auth/logout` (clears cookie & stored refresh hash), `GET /api/v1/auth/me`.
- **Customer Only**: `/api/v1/customers/profile`, `/api/v1/addresses*`, `POST /api/v1/bookings`, `PATCH /api/v1/bookings/:id/confirm`, `POST /api/v1/reviews`.
- **Worker Only**: `/api/v1/workers/profile`, `/api/v1/workers/availability`, `/api/v1/worker/bookings/requests`, `PATCH /api/v1/worker/bookings/:id/accept|reject|start|complete`.
- **Admin Only**: All `/api/v1/admin/*` endpoints.

## Booking Lifecycle & Concurrency Protection

`PENDING → ACCEPTED → CONFIRMED → IN_PROGRESS → COMPLETED` (plus `REJECTED` and `CANCELLED` with required reason).

Accepting a booking creates an atomic unique `BookingSlotReservation` (`{ worker, scheduledDate, timeSlot }`) to prevent overlapping double-bookings and cleans up the reservation if the transition fails or the booking is cancelled/rejected.

## Commands

```bash
npm test             # Run automated tests (node --test)
npm run dev          # Start development server with nodemon
npm start            # Start production server
npm run seed:categories
npm run create:admin
```

## Known Limitations

- Payment records track `CASH` and `UPI` metadata only; no real payment gateway (e.g., Razorpay) is integrated.
- No SMS OTP or push notification providers are connected.
- Frontend integration is scheduled for TASK 06.
