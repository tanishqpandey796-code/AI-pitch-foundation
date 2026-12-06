# DirectPro — Direct Local Services Platform (Frontend)

Production-oriented React + Vite frontend for a direct local services booking platform connecting customers directly with verified independent service professionals.

## Implemented Applications

- **Task 01 — Frontend Foundation**: Shared design system, Axios API client (`src/services/api.js`), centralized routing (`src/routes/AppRoutes.jsx`), and reusable UI components (`src/components/common/`).
- **Task 02 — Customer Panel** (`/customer/*`): Dashboard, Browse Services (12 categories), Find Workers (search/filter/sort/profile modal), My Bookings (details, reschedule, cancel, review completed bookings, book again), and My Profile.
- **Task 03 — Worker Panel** (`/worker/*`): Dashboard (KPIs, demo earnings, availability toggle), Booking Requests (accept/reject with reason, attachment preview), My Bookings (6 status tabs, detail timeline, valid transitions), My Services (CRUD + availability), and My Profile (10 sections + completeness indicator).
- **Task 04 — Admin Panel** (`/admin/*`): Analytics Dashboard (8 KPIs, visual trends/distributions), Customer Management (search/sort/pagination/activate-deactivate), Worker Verification (inspect/approve/reject/docs/suspend/reactivate), Booking Management, Service Category Management, and Reports & Complaints.

> **Demo Mode Notice**: All panels currently operate on separated local mock data in `src/data/`. No backend APIs, database connections, authentication servers, or payment gateways are connected yet.

## Tech Stack

- **React 18** + **Vite 6**
- **JavaScript** (ESM)
- **Tailwind CSS**
- **React Router DOM**
- **Lucide React**
- **Axios** (configured centrally via environment variables)

## Project Structure

```text
src/
├── assets/               # Static assets
├── components/
│   ├── common/           # Shared UI, EmptyState, NotificationDropdown, Nav, Modals
│   ├── customer/         # Customer-specific UI modules
│   ├── worker/           # Worker-specific UI modules
│   └── admin/            # Admin-specific UI modules
├── context/              # AppContext, CustomerContext, WorkerContext, AdminContext
├── data/                 # Separated local mock data (customerMockData, worker*, admin/*)
├── hooks/                # Reusable hooks (useDisclosure, useClickOutside)
├── layouts/
│   ├── CustomerLayout.jsx
│   ├── WorkerLayout.jsx
│   └── AdminLayout.jsx
├── pages/
│   ├── auth/             # Public landing, login, register, 404
│   ├── customer/         # Customer portal pages
│   ├── worker/           # Worker portal pages
│   └── admin/            # Admin console pages
├── routes/
│   └── AppRoutes.jsx     # Centralized route configuration
├── services/
│   └── api.js            # Centralized Axios instance
├── styles/
│   └── index.css         # Tailwind directives & CSS tokens
├── utils/                # Utility helpers & navigation constants
├── App.jsx
└── main.jsx
```

## Setup & Commands

1. **Install dependencies**
   ```bash
   npm install
   ```
   *(On Windows PowerShell where execution policy restricts `npm.ps1`, use `npm.cmd`.)*

2. **Configure environment variables**
   Copy `.env.example` to `.env` when connecting a backend API:
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `VITE_API_BASE_URL` — Base API URL used by `src/services/api.js`
   - `VITE_API_TIMEOUT` — Request timeout in milliseconds
   - `VITE_APP_NAME` — Application display name

3. **Run development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Preview production build**
   ```bash
   npm run preview
   ```

## Available Routes

- **Public**: `/`, `/login`, `/register`
- **Customer**: `/customer/dashboard`, `/customer/services`, `/customer/workers`, `/customer/bookings`, `/customer/profile`
- **Worker**: `/worker/dashboard`, `/worker/requests`, `/worker/bookings`, `/worker/services`, `/worker/profile`
- **Admin**: `/admin/dashboard`, `/admin/customers`, `/admin/workers`, `/admin/bookings`, `/admin/categories`, `/admin/reports`
