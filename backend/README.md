# Direct Services Platform — Backend API

Production-oriented Node.js (ESM) + Express + MongoDB backend inside `/backend` for the Direct Services Platform.

> **Full-Stack Integration**: Connected with Customer, Worker, and Admin React frontends in **TASK 06**.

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

## MongoDB Atlas Setup Guide (Recommended for Environments Without Local MongoDB)

If local `mongod` or Docker is not installed on your machine, connect to a persistent **MongoDB Atlas** cluster:

1. **Create a Free Cluster**:
   - Sign in to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) and create an `M0` Free cluster.
2. **Create a Database User**:
   - Navigate to **Security -> Database Access -> Add New Database User**.
   - Use Password authentication (e.g., username `directpro_app` and a strong generated password; URL-encode special characters in passwords).
   - Grant **Read and write to any database** (`readWriteAnyDatabase`) or scope to the `direct_services` database.
3. **Configure Network Access**:
   - Navigate to **Security -> Network Access -> Add IP Address**.
   - Click **Add Current IP Address** (or `0.0.0.0/0` temporarily for dynamic dev IPs).
4. **Copy the Connection URI**:
   - Go to **Database -> Connect -> Drivers (Node.js)** and copy the SRV URI, specifying `/direct_services` as the database name:
     ```env
     MONGODB_URI=mongodb+srv://<username>:<password>@<cluster-host>/direct_services?retryWrites=true&w=majority&appName=<AppName>
     ```
5. **Update `backend/.env` and Provision Initial Data**:
   ```bash
   cd backend
   npm run seed:categories
   npm run create:admin
   npm run dev
   ```
6. **Verify Health & Persistence**:
   - Confirm `GET http://localhost:5000/api/v1/health` returns `"database": "connected"`.
   - Start the React frontend (`npm run dev` at project root) and verify registration, login, bookings, and restarts.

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
