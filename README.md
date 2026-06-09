# FleetOps — Smart Intra-City Logistics Engine

> A full-stack logistics dispatch and payout management system built for intra-city delivery operations. Designed for ops managers to assign fleet vehicles to delivery orders intelligently, track SLA compliance, and calculate driver payouts dynamically.

---

## Table of Contents

1. [System Overview](#system-overview)
2. [Architecture](#architecture)
3. [Tech Stack](#tech-stack)
4. [Database Schema](#database-schema)
5. [Core Logic: Dispatch Engine](#core-logic-dispatch-engine)
6. [Core Logic: Payout Calculator](#core-logic-payout-calculator)
7. [Security Architecture](#security-architecture)
8. [API Reference](#api-reference)
9. [Changelog](#changelog)
10. [Setup & Running Locally](#setup--running-locally)
11. [Project Structure](#project-structure)

---

## System Overview

FleetOps is an **internal operations dashboard** for an intra-city logistics company (think Porter, Dunzo, Shadowfax). An ops admin can:

- Register and manage a fleet of delivery vehicles
- Create and track delivery orders with priority levels
- Run an automated dispatch engine that assigns orders to the most optimal vehicle
- Calculate driver payouts with SLA penalty deductions
- Authenticate via email/password or Google OAuth2

The system is scoped to **intra-city operations** — short distances, same-day deliveries, lightweight to medium cargo (up to 500kg via mini trucks).

---

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENT LAYER                             │
│                                                                 │
│   React.js SPA (localhost:3000)                                 │
│   ┌──────────┐  ┌───────────┐  ┌──────────────┐                 │
│   │ Login UI │  │ Dashboard │  │ Modals/Forms │                 │
│   └──────────┘  └───────────┘  └──────────────┘                 │
│                        │ HTTP + Bearer JWT                      │
└────────────────────────┼────────────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────────────┐
│                      API LAYER                                  │
│                                                                 │
│   Spring Boot 3.5 (localhost:8080)                              │
│                                                                 │
│   ┌─────────────────────────────────────────────────────────┐   │
│   │                  Security Layer                         │   │
│   │   JwtFilter → extracts email + role from token claims   │   │
│   │   SecurityConfig → stateless, /api/auth/** permitAll    │   │
│   │   OAuth2Login → Google → JWT bridge                     │   │
│   └─────────────────────────────────────────────────────────┘   │
│                                                                 │
│   ┌──────────┐  ┌───────────┐  ┌──────────┐  ┌────────────┐     │
│   │  Auth    │  │  Orders   │  │ Vehicles │  │  Dispatch  │     │
│   │Controller│  │Controller │  │Controller│  │ Controller │     │
│   └────┬─────┘  └─────┬─────┘  └────┬─────┘  └─────┬──────┘     │
│        │              │              │               │          │
│   ┌────▼─────┐  ┌─────▼─────┐  ┌────▼─────┐  ┌─────▼──────┐     │
│   │  Auth    │  │  Order    │  │ Vehicle  │  │  Dispatch  │     │
│   │ Service  │  │  Service  │  │ Service  │  │  Service   │     │
│   └────┬─────┘  └─────┬─────┘  └────┬─────┘  └─────┬──────┘     │
│        │              │              │               │          │
│   ┌────▼──────────────▼──────────────▼───────────────▼──────┐   │
│   │              Repository Layer (Spring Data JPA)         │   │
│   └─────────────────────────┬───────────────────────────────┘   │
└─────────────────────────────┼───────────────────────────────────┘
                              │ JDBC / HikariCP
┌─────────────────────────────▼───────────────────────────────────┐
│                        DATA LAYER                               │
│                                                                 │
│   PostgreSQL 17 on Supabase                                     │
│   ┌─────────┐   ┌──────────────────┐   ┌──────────────────┐     │
│   │  users  │   │  delivery_orders │   │    vehicles      │     │
│   └─────────┘   └──────────────────┘   └──────────────────┘     │
│                                                                 │
│   Flyway manages schema migrations (V1, V2)                     │
└─────────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

| Layer | Technology | Version | Reason |
|-------|-----------|---------|--------|
| Backend | Java Spring Boot | 3.5.14 | Enterprise-grade REST APIs, mature ecosystem |
| Language | Java | 21 (LTS) | Latest LTS, virtual threads ready |
| Build | Maven | 3.9+ | Dependency management, reproducible builds |
| Database | PostgreSQL | 17 (Supabase) | Relational integrity, hosted, zero-ops |
| Migrations | Flyway | Auto via Boot | Version-controlled schema changes |
| ORM | Hibernate / JPA | 6.6 | Clean entity mapping, lazy loading |
| Security | Spring Security + JWT | jjwt 0.12.3 | Stateless auth, no server-side sessions |
| OAuth2 | Google OAuth2 | Spring Security OAuth2 | Social login with JWT bridge |
| Frontend | React.js | 18 (CRA) | Component-based SPA |
| HTTP Client | Axios | Latest | Promise-based requests |
| Icons | Lucide React | 0.383 | Consistent, lightweight icon set |
| Toasts | React Hot Toast | Latest | Non-blocking user feedback |
| Fonts | DM Sans + Geist Mono | Google Fonts | Clean, readable, non-generic |

---

## Database Schema

### V1 — Initial Schema (`V1__init_schema.sql`)

```sql
CREATE TABLE users (
    id             BIGSERIAL PRIMARY KEY,
    name           VARCHAR(100) NOT NULL,
    email          VARCHAR(100) UNIQUE NOT NULL,
    password       VARCHAR(255),
    role           VARCHAR(20)  NOT NULL DEFAULT 'ADMIN',
    oauth_provider VARCHAR(50),
    oauth_id       VARCHAR(255),
    created_at     TIMESTAMP DEFAULT NOW()
);

CREATE TABLE vehicles (
    id                   BIGSERIAL PRIMARY KEY,
    registration_number  VARCHAR(50)    UNIQUE NOT NULL,
    driver_name          VARCHAR(100)   NOT NULL,
    max_weight_capacity  DECIMAL(10,2)  NOT NULL,
    current_load         DECIMAL(10,2)  DEFAULT 0.0,
    status               VARCHAR(20)    DEFAULT 'AVAILABLE',
    created_at           TIMESTAMP DEFAULT NOW()
);

CREATE TABLE delivery_orders (
    id                BIGSERIAL PRIMARY KEY,
    tracking_number   VARCHAR(100)  UNIQUE NOT NULL,
    customer_name     VARCHAR(100)  NOT NULL,
    pickup_location   VARCHAR(255)  NOT NULL,
    delivery_location VARCHAR(255)  NOT NULL,
    weight            DECIMAL(10,2) NOT NULL,
    distance_km       DECIMAL(10,2) NOT NULL,
    base_fare         DECIMAL(10,2) NOT NULL,
    priority          VARCHAR(10)   NOT NULL DEFAULT 'LOW',
    status            VARCHAR(20)   NOT NULL DEFAULT 'PENDING',
    vehicle_id        BIGINT REFERENCES vehicles(id),
    expected_delivery TIMESTAMP,
    actual_delivery   TIMESTAMP,
    final_payout      DECIMAL(10,2),
    created_at        TIMESTAMP DEFAULT NOW()
);
```

### V2 — Vehicle Type (`V2__add_vehicle_type.sql`)

```sql
ALTER TABLE vehicles
ADD COLUMN vehicle_type VARCHAR(20) DEFAULT 'MINI_TRUCK';
```

| Type | Max Capacity | Use Case |
|------|-------------|----------|
| TWO_WHEELER | ~20kg | Documents, food, small parcels |
| THREE_WHEELER | ~150kg | Groceries, mid-size parcels |
| MINI_TRUCK | ~500kg | Appliances, bulk goods |

### Entity Relationships

```
users ──────────────────────────── (no FK — single-tenant ops tool)

vehicles (1) ──────────────── (*) delivery_orders
    id  ──────────────────────── vehicle_id

One vehicle → many orders assigned over time
```

---

## Core Logic: Dispatch Engine

**Endpoint:** `POST /api/dispatch/run`  
**File:** `DispatchService.java`

### Flow

```
POST /api/dispatch/run
         │
         ▼
┌──────────────────────┐
│  Fetch PENDING orders │
│  sorted by priority   │
│  HIGH → MEDIUM → LOW  │   ← custom JPQL query
└──────────┬───────────┘
           │
           ▼
    Any pending? ──── NO ──→ "No pending orders to dispatch"
           │ YES
           ▼
┌──────────────────────┐
│  Fetch AVAILABLE     │
│  vehicles            │
└──────────┬───────────┘
           │
    Any free? ──── NO ──→ "No available vehicles for dispatch"
           │ YES
           ▼
┌─────────────────────────────────────────────────┐
│  FOR EACH order (HIGH priority first):          │
│                                                 │
│  vehicles.stream()                              │
│    .filter(v -> remainingCapacity >= weight)    │
│    .min(Comparator.comparingDouble(             │
│           Vehicle::getUtilizationRate))         │
│                                                 │
│  If match found:                                │
│    order.status  = ASSIGNED                     │
│    order.vehicle = best                         │
│    vehicle.load += order.weight                 │
│    save both                                    │
└─────────────────────────────────────────────────┘
           │
           ▼
  "Dispatch complete. X/Y orders assigned."
```

### Priority Sort Query

```java
// DeliveryOrderRepository.java
@Query("SELECT o FROM DeliveryOrder o WHERE o.status = 'PENDING' " +
       "ORDER BY CASE o.priority " +
       "WHEN 'HIGH' THEN 1 WHEN 'MEDIUM' THEN 2 WHEN 'LOW' THEN 3 END")
List<DeliveryOrder> findPendingOrdersByPriority();
```

### Utilization Rate

```
utilizationRate = (currentLoad / maxWeightCapacity) × 100

Vehicle A: 80kg / 200kg  = 40%
Vehicle B: 60kg / 150kg  = 40%
Vehicle C: 20kg / 200kg  = 10%  ← lowest → wins the assignment
```

### Worked Example

```
Orders (priority sorted):
  [1] HIGH   — Amit Shah,   40kg
  [2] MEDIUM — Priya Mehta, 80kg
  [3] LOW    — Ravi Joshi,  120kg

Vehicles:
  V1: MH-01-AB-1234, max 200kg, load 0kg (0% util)
  V2: MH-02-CD-5678, max 150kg, load 0kg (0% util)

Round 1 — HIGH (40kg):
  Both eligible, both 0% → V1 assigned
  V1 load → 40kg (20%)

Round 2 — MEDIUM (80kg):
  V1=20%, V2=0% → V2 wins
  V2 load → 80kg (53.3%)

Round 3 — LOW (120kg):
  V1 remaining=160kg ✅  V2 remaining=70kg ❌
  Only V1 eligible → V1 assigned
  V1 load → 160kg (80%)

Result: 3/3 assigned ✅
```

---

## Core Logic: Payout Calculator

**Endpoint:** `POST /api/dispatch/payout/{orderId}`  
**File:** `PayoutService.java`

### Formula

```
Payout = BaseFare + (DistanceKm × WeightMultiplier) - SLAPenalty
```

### Weight Multiplier

```
weight ≤ 50kg   →  1.0x  (standard)
weight > 50kg   →  1.5x  (heavy surcharge)
weight > 100kg  →  2.0x  (bulk surcharge)
```

### SLA Penalty

```
if actualDelivery > expectedDelivery:
  minutesLate  = actualDelivery − expectedDelivery
  blocks       = floor(minutesLate / 30)
  penaltyRate  = blocks × 10%
  penaltyRate  = MIN(penaltyRate, 50%)    ← hard cap
  penalty      = (baseFare + distanceCost) × penaltyRate
else:
  penalty = 0
```

### Worked Example

```
Order: 40kg, 15km, baseFare=₹200, 90 min late

Weight multiplier : 40kg ≤ 50kg  → 1.0
Distance cost     : 15 × 1.0     = ₹15.00
Base + distance   : 200 + 15     = ₹215.00

SLA penalty:
  minutesLate = 90
  blocks      = 90 / 30 = 3
  rate        = 3 × 10% = 30%  (≤ 50% cap ✅)
  penalty     = ₹215 × 30%    = ₹64.50

Final payout: ₹215.00 − ₹64.50 = ₹150.50 ✅
```

---

## Security Architecture

```
Incoming request
      │
      ▼
┌────────────────────────────────────────────┐
│                JwtFilter                   │
│  Reads "Authorization: Bearer <token>"     │
│  isTokenValid? → extract email + role      │
│  Sets SecurityContext (no DB lookup)       │
└────────────────────┬───────────────────────┘
                     │
                     ▼
┌────────────────────────────────────────────┐
│            SecurityConfig                  │
│  /api/auth/**       → permitAll            │
│  everything else    → authenticated()      │
│  dispatch + delete  → ADMIN role required  │
└────────────────────────────────────────────┘

JWT Payload:
{
  "sub":  "user@email.com",
  "role": "ADMIN",
  "iat":  <issued at>,
  "exp":  <issued at + 24h>
}

Google OAuth2 Flow:
  1. Browser → /oauth2/authorization/google
  2. Google consent screen
  3. Callback → /login/oauth2/code/google  (Spring handles)
  4. SecurityConfig.successHandler fires
  5. generateTokenFromOAuth() → JWT with ADMIN role
  6. Redirect → localhost:3000?token=<jwt>
  7. React stores token in localStorage → Dashboard loads
```

---

## API Reference

All protected endpoints require: `Authorization: Bearer <token>`

### Auth

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/auth/register` | None | Register new admin user |
| POST | `/api/auth/login` | None | Login, returns JWT |
| GET | `/oauth2/authorization/google` | None | Initiate Google OAuth2 |

### Orders

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/orders` | JWT | List all orders |
| POST | `/api/orders` | JWT | Create new order |
| GET | `/api/orders/{id}` | JWT | Get order by ID |
| PUT | `/api/orders/{id}` | JWT | Update order (incl. actualDelivery) |
| DELETE | `/api/orders/{id}` | JWT | Delete order |

### Vehicles

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| GET | `/api/vehicles` | JWT | List all vehicles |
| POST | `/api/vehicles` | JWT | Add new vehicle |
| GET | `/api/vehicles/{id}` | JWT | Get vehicle by ID |
| PUT | `/api/vehicles/{id}` | JWT | Update vehicle |
| DELETE | `/api/vehicles/{id}` | JWT + ADMIN | Delete vehicle |

### Dispatch

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | `/api/dispatch/run` | JWT + ADMIN | Run automated dispatch engine |
| POST | `/api/dispatch/payout/{id}` | JWT + ADMIN | Calculate final payout for order |

---

## Changelog

### V1 — Foundation
- Spring Boot project scaffolded with Maven
- PostgreSQL connected via Supabase
- Flyway V1 migration: users, vehicles, delivery_orders tables
- JWT authentication — register + login
- CRUD for vehicles and orders
- Dispatch engine — priority sort + lowest utilization assignment
- Payout calculator — weight multiplier + SLA penalty capped at 50%
- React frontend — login page + operations dashboard
- Google OAuth2 — full flow with JWT bridge

### V1.1 — Bug Fixes
- Fixed `ddl-auto=none` — was rejecting DECIMAL columns as wrong type
- Fixed `JwtFilter` — no longer queries DB on every request, reads claims directly from token
- Fixed OAuth role double-prefix — `generateTokenFromOAuth` now always assigns ADMIN
- Removed duplicate `setCreatedAt()` from services — `@PrePersist` handles it
- Added `@JsonIgnoreProperties` to fix Hibernate proxy serialization error on order responses

### V1.2 — Security Hardening
- Added `@EnableMethodSecurity` to SecurityConfig
- Added `@PreAuthorize("hasRole('ADMIN')")` to dispatch and vehicle delete endpoints
- Added `GlobalExceptionHandler` — converts RuntimeExceptions to proper 404/400 responses
- Added guard in PayoutService — prevents double-payout on already DELIVERED orders

### V2 — Vehicle Classification
- Flyway V2 migration: added `vehicle_type` column to vehicles
- Added `VehicleType` enum: `TWO_WHEELER`, `THREE_WHEELER`, `MINI_TRUCK`
- Frontend: vehicle type shown in vehicles table
- Frontend: vehicle type dropdown in Add Vehicle modal with capacity hints
- Frontend: complete UI redesign — dark industrial theme, DM Sans + Geist Mono

---

## Setup & Running Locally

### Prerequisites

| Tool | Version |
|------|---------|
| Java | 17+ (21 recommended) |
| Maven | 3.6+ |
| Node.js | 18+ |
| npm | 9+ |
| PostgreSQL | Any (or Supabase — free tier works) |

### 1. Clone the repository

```bash
git clone https://github.com/YOUR_USERNAME/logistics-engine.git
cd logistics-engine
```

### 2. Configure the backend

Copy the example env file and fill in your values:

```bash
cd backend
cp .env.example .env
```

Edit `.env` with your actual credentials:
DB_URL=jdbc:postgresql://db.YOUR_PROJECT.supabase.co:5432/postgres
DB_USERNAME=postgres
DB_PASSWORD=your_supabase_password
JWT_SECRET=your_256_bit_hex_secret
JWT_EXPIRATION=86400000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret

> To generate a JWT secret:
> ```bash
> node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
> ```

### 3. Run the backend

```bash
cd backend
mvn spring-boot:run
```

Flyway automatically runs all migrations (V1, V2) on first start.  
Backend runs at: `http://localhost:8080`

### 4. Run the frontend

```bash
cd frontend
npm install
npm start
```

Frontend runs at: `http://localhost:3000`

### 5. Login

| Method | Credentials |
|--------|-------------|
| Email/Password | `admin@logistics.com` / `admin123` |
| Google OAuth | Click "Continue with Google" on login page |

> First time? Register via `POST /api/auth/register` with `{"name":"Admin","email":"admin@logistics.com","password":"admin123"}`

### 6. Test the full flow

```
1. Add vehicles       → "+ Add Vehicle" in the Vehicles tab
2. Create orders      → "+ New Order" in the Orders tab
3. Run dispatch       → "Run Dispatch" button in sidebar
                        Orders get assigned to the optimal vehicle automatically
4. Calculate payout   → "Calc Payout" on any ASSIGNED order
                        Enter actual delivery time (leave blank if on time)
                        Final payout computed with SLA penalty applied
```

---

## Project Structure

```
logistics-engine/
├── backend/
│   └── src/main/
│       ├── java/com/logistics/engine/
│       │   ├── config/
│       │   │   └── SecurityConfig.java
│       │   ├── controller/
│       │   │   ├── AuthController.java
│       │   │   ├── DispatchController.java
│       │   │   ├── OrderController.java
│       │   │   └── VehicleController.java
│       │   ├── dto/
│       │   │   ├── AuthRequest.java
│       │   │   └── AuthResponse.java
│       │   ├── entity/
│       │   │   ├── DeliveryOrder.java
│       │   │   ├── User.java
│       │   │   └── Vehicle.java
│       │   ├── exception/
│       │   │   └── GlobalExceptionHandler.java
│       │   ├── repository/
│       │   │   ├── DeliveryOrderRepository.java
│       │   │   ├── UserRepository.java
│       │   │   └── VehicleRepository.java
│       │   ├── security/
│       │   │   ├── JwtFilter.java
│       │   │   └── JwtUtil.java
│       │   └── service/
│       │       ├── AuthService.java
│       │       ├── DispatchService.java
│       │       ├── OrderService.java
│       │       ├── PayoutService.java
│       │       └── VehicleService.java
│       └── resources/
│           ├── application.properties
│           └── db/migration/
│               ├── V1__init_schema.sql
│               └── V2__add_vehicle_type.sql
├── frontend/
│   └── src/
│       ├── App.js
│       ├── App.css
│       └── components/
│           ├── Login.js
│           └── Dashboard.js
└── README.md
```

---

*Built for the Smart Logistics Matching Engine — Software Developer Assessment.*