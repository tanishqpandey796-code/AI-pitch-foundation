# DirectPro — Direct Local Services Platform (Frontend Foundation)

Frontend foundation for a production-oriented local services booking platform connecting customers directly with verified independent service professionals.

## Tech Stack

- **React 18** + **Vite**
- **JavaScript** (ESM)
- **Tailwind CSS**
- **React Router DOM**
- **Lucide React**
- **Axios** (configured centrally via environment variables)

## Project Structure

```text
src/
├── assets/               # Static images, logos, and icons
├── components/
│   ├── common/           # Reusable UI & navigation components
│   ├── customer/         # Customer-specific UI modules
│   ├── worker/           # Worker-specific UI modules
│   └── admin/            # Admin-specific UI modules
├── context/              # Application-level React contexts
├── hooks/                # Custom React hooks
├── layouts/
│   ├── CustomerLayout.jsx
│   ├── WorkerLayout.jsx
│   └── AdminLayout.jsx
├── pages/
│   ├── auth/             # Public landing, login, register, 404
│   ├── customer/         # Customer portal routes
│   ├── worker/           # Worker portal routes
│   └── admin/            # Admin console routes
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

## Setup Instructions

1. **Install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and adjust as needed:
   ```bash
   cp .env.example .env
   ```
   Variables:
   - `VITE_API_BASE_URL` — Base API URL used by `src/services/api.js`
   - `VITE_API_TIMEOUT` — Request timeout in milliseconds
   - `VITE_APP_NAME` — Application display name

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Build for production**
   ```bash
   npm run build
   ```

5. **Preview the production build**
   ```bash
   npm run preview
   ```

## Available Routes

- **Public**: `/`, `/login`, `/register`
- **Customer**: `/customer/dashboard`, `/customer/services`, `/customer/workers`, `/customer/bookings`, `/customer/profile`
- **Worker**: `/worker/dashboard`, `/worker/requests`, `/worker/bookings`, `/worker/services`, `/worker/profile`
- **Admin**: `/admin/dashboard`, `/admin/customers`, `/admin/workers`, `/admin/bookings`, `/admin/categories`, `/admin/reports`
