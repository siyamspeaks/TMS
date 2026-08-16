# Transport Management System (TMS)

A full-stack starter project for managing vehicles, drivers, trips, shipments, fuel/expenses,
maintenance, invoicing, live tracking, notifications, and reports.

**Stack:** React (frontend) · Node.js/Express (backend) · MySQL (database)

---

## 1. Project Structure

```
tms-project/
├── database/
│   └── schema.sql          # Full MySQL schema (13 tables, indexes, seed row)
├── backend/                # Node.js + Express REST API
│   ├── config/db.js        # MySQL connection pool
│   ├── controllers/        # Business logic per module
│   ├── routes/             # Express routers per module
│   ├── middleware/auth.js  # JWT auth + role-based access control
│   ├── utils/               # asyncHandler + generic CRUD factory
│   ├── server.js
│   └── .env.example
└── frontend/                # React (Create React App) SPA
    ├── src/
    │   ├── api/axios.js     # Axios instance with JWT interceptor
    │   ├── context/AuthContext.js
    │   ├── components/      # Layout, DataTable, StatCard, ProtectedRoute
    │   ├── pages/            # Login, Dashboard, Vehicles, Drivers, Trips, Shipments,
    │   │                      Maintenance, Fuel & Expenses, Invoices, Reports, Notifications, Track
    │   └── App.js
    └── .env.example
```

## 2. Features Implemented

| Module | What's included |
|---|---|
| **Auth & Roles** | Register/Login (JWT), roles: admin, dispatcher, driver, customer |
| **Vehicles** | CRUD, capacity, fuel type, status |
| **Drivers** | Profiles linked to user accounts, license info, availability |
| **Routes** | Pickup/drop-off, distance, ETA |
| **Trips** | Create + assign vehicle/driver, status flow (pending → assigned → in_progress → completed/cancelled/delayed), auto-frees vehicle/driver on completion |
| **Shipments** | Booking, auto-generated tracking number, status flow, **public tracking page** (no login) |
| **Live Tracking** | POST/GET GPS pings per trip (`trip_locations` table) |
| **Fuel & Expenses** | Fuel logs and toll/repair/other expenses per vehicle/trip |
| **Maintenance** | Service logs + automatic "due within 14 days / overdue" alerts |
| **Invoicing & Payments** | Create invoices, record payments, auto-marks invoice paid when fully covered |
| **Dashboard** | Active trips, available vehicles, delayed deliveries, revenue/costs |
| **Notifications** | Per-user notifications (auto-created on trip assignment), mark as read |
| **Reports** | Vehicle utilization, driver performance, fuel consumption, delivery history |

This is a solid, working **starter/scaffold** — the core plumbing (auth, roles, database,
CRUD, status workflows, dashboard aggregation) is real and functional. Extend it with things
like a map SDK (Google Maps/Leaflet) for the tracking view, file uploads for proof-of-delivery
photos, PDF invoice generation, and email/SMS notifications as next steps.

---

## 3. Setup Instructions

### A. Database (MySQL)

1. Make sure MySQL is installed and running.
2. Import the schema:
   ```bash
   mysql -u root -p < database/schema.sql
   ```
   This creates the `tms_db` database with all tables, indexes, and one placeholder admin row.
3. **Important:** the seed admin row's password hash is a placeholder. Instead, register your
   first admin through the API once the backend is running (step B), e.g.:
   ```bash
   curl -X POST http://localhost:5000/api/auth/register \
     -H "Content-Type: application/json" \
     -d '{"name":"Admin","email":"admin@tms.com","password":"Admin@123","role":"admin"}'
   ```

### B. Backend (Node.js/Express)

```bash
cd backend
cp .env.example .env
# edit .env with your MySQL credentials and a strong JWT_SECRET
npm install
npm run dev      # nodemon, auto-restarts on changes
# or: npm start
```
The API runs at `http://localhost:5000/api` by default. Health check: `GET /api/health`.

### C. Frontend (React)

```bash
cd frontend
cp .env.example .env
# edit .env if your backend runs on a different URL
npm install
npm start
```
The app runs at `http://localhost:3000`.

---

## 4. Typical Workflow

1. Register an **admin** account, then log in.
2. Register **driver** and **customer** accounts (via the Register page or API).
3. As admin/dispatcher: add **vehicles**, add **driver profiles** (linking a driver user's ID),
   plan **routes**.
4. Create a **trip** (assigns an available vehicle + driver to a route).
5. Book a **shipment** for a customer, optionally link it to a trip.
6. Update trip/shipment status as work progresses; the public `/track` page lets
   customers check status by tracking number without logging in.
7. Log **fuel** and **expenses** against vehicles/trips.
8. Log **maintenance** service records — the system flags upcoming/overdue service.
9. Create an **invoice** for a shipment and record payments.
10. Check the **Dashboard** and **Reports** pages for utilization, performance, and revenue/cost data.

---

## 5. API Overview

All endpoints are prefixed with `/api`. Protected routes require `Authorization: Bearer <token>`.

- `POST /auth/register`, `POST /auth/login`, `GET /auth/me`
- `GET|POST /vehicles`, `GET|PUT|DELETE /vehicles/:id`
- `GET|POST /drivers`, `GET|PUT|DELETE /drivers/:id`
- `GET|POST /routes`, `GET|PUT|DELETE /routes/:id`
- `GET|POST /trips`, `GET /trips/:id`, `PATCH /trips/:id/status`, `DELETE /trips/:id`
- `POST|GET /trips/:id/location` (live tracking)
- `GET|POST /shipments`, `GET /shipments/:id`, `PATCH /shipments/:id/status`
- `GET /shipments/track/:trackingNumber` (public)
- `GET|POST /maintenance`, `GET /maintenance/alerts`
- `GET|POST /fuel-logs`, `GET|POST /expenses`
- `GET|POST /invoices`, `POST /invoices/:id/pay`
- `GET|POST /notifications`, `PATCH /notifications/:id/read`
- `GET /dashboard/summary`
- `GET /dashboard/reports/vehicle-utilization`
- `GET /dashboard/reports/driver-performance`
- `GET /dashboard/reports/fuel-consumption`
- `GET /dashboard/reports/delivery-history`

---

## 6. Notes

- Passwords are hashed with **bcrypt**; sessions use **JWT** (7-day expiry by default).
- Role-based access control middleware (`authorize('admin', 'dispatcher')`) restricts
  sensitive create/update/delete actions.
- The frontend uses plain CSS (no UI framework) so it's easy to restyle.
- For production: move secrets out of `.env` into a secrets manager, add HTTPS,
  add input validation/rate limiting, and consider connection pooling tuned to your load.
