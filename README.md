# Virtual Coffee Shop

A full-stack Next.js + SQLite virtual coffee shop featuring real-time Cashier and Kitchen views over Server-Sent Events (SSE), atomic ingredient-level stock reservations, and support for both human ("Bipedal") and dog ("Quadruped") customers.

**Live Demo:** [https://ahurd-coffee-shop-fb3578f7ec5f.herokuapp.com/](https://ahurd-coffee-shop-fb3578f7ec5f.herokuapp.com/)

## Quick Start

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) (defaults to **Cashier**).

### Scripts

- `npm run dev` — Start the Next.js development server
- `npm run build` — Create an optimized production build
- `npm run start` — Run the production server
- `npm run verify` — Run TypeScript typechecking, ESLint, and Prettier checks
- `npm run test:e2e` — Run the Playwright end-to-end test suite (API contracts, concurrency, SSE sync, order lifecycle, inventory management, and counter flows)

## Using the App

1. **Cashier (`/cashier`, also `/`)**
   - Click **Next Customer** to bring a guest to the counter.
   - Use **Random Customer** or edit **Name**, **Customer Type** (`Human` or `Dog`), **Currency** (`USD`, `EUR`, `GBP`, `CAD`, `JPY` for humans; `STK` sticks for dogs), and **Budget**, then click **Start Order** (or **Walk Away**).
   - Select items from the **Bipedal Menu** or **Quadruped Menu** and click **Submit Order**. Over-budget carts are rejected at submission, and ingredient shortages return a structured `409` error.
2. **Kitchen (`/kitchen`)**
   - Open `/kitchen` in a second browser tab to watch new orders and inventory reservations sync in real time via SSE.
   - Transition orders (`Prepare` → `Complete`, or `Cancel`) and adjust stock with **Restock** / **Waste**.
3. **Reset Shop Store**
   - Click **Reset Shop Store** in the header at any time to restore the seeded inventory and menu and reset order numbering.

## Architecture Overview

- **`app/` (Next.js App Router shell):**
  - Pages (`/`, `/cashier`, `/kitchen`) and thin API route adapters (`app/api/orders`, `app/api/orders/[id]`, `app/api/inventory/[id]/adjust`, `app/api/events`, `app/api/reset`).
- **`libs/coffee-shop/` (Modular feature libraries, barrel-enforced via `tsconfig.json` and ESLint):**
  - `api/domain/` — Zod-first domain schemas, per-endpoint wire contracts (`contracts/placeOrder`, `contracts/transitionOrder`, `contracts/adjustStock`, `contracts/resetShop`, `contracts/shopState`), and typed `{ status, data }` HTTP unions.
  - `api/client/` — Framework-agnostic HTTP client (`request`, `coffeeShopService`) and SSE subscriber (`subscribeToShopEvents`).
  - `api/routes/` — Web `Request`/`Response` route handlers, `routeHelpers`, and `errorResponses`.
  - `persistence/` — SQLite database client (`better-sqlite3` in WAL mode), `runInTransaction` (`BEGIN IMMEDIATE` + post-commit `onCommit` SSE notifications), and `ShopRepository`.
  - `ui/` — Feature components (`customer-counter/` with species/currency configs and simulated customer generator, `inventory/`, `order-queue/`), `state/` (`ShopProvider`, `useEventsStream`, `useShop`), and semantic theme primitives (`Card`, `Button`, `Badge`, `Alert`, `ToastProvider`).
  - `mocks/` — Seeded menu and inventory catalog (`INITIAL_MENU`, `INITIAL_INVENTORY`).
  - `utils/` — Shared error helpers (`getErrorMessage`).

## Stock & Concurrency Model

- **Sellable stock:** `physical_qty - reserved_qty`, enforced with `CHECK (reserved_qty <= physical_qty)` and conditional SQL updates.
- **Order lifecycle:**
  - `pending`: reserves required ingredients (`reserved_qty += qty`).
  - `preparing`: commits reserved stock (`physical_qty -= qty`, `reserved_qty -= qty`).
  - `cancelled`: releases reserved stock if still `pending`.
- **Post-commit SSE:** Subscribers on `/api/events` (with a 20s keepalive heartbeat) are notified only after `COMMIT` succeeds.

## Deployment Notes (Heroku)

- Configured with `Procfile` (`web: npm run start`) and `"engines"` in `package.json`.
- Designed for a **single web dyno** (`web=1`) backed by local SQLite (`data/coffee-shop.sqlite`, auto-initialized and seeded on boot). Ephemeral dyno restarts reset the database to the initial seed.
- Horizontal multi-pod scaling would replace `persistence/` (`ShopRepository`) with a shared database (e.g., PostgreSQL) and an external pub/sub layer (e.g., Redis) for SSE fan-out.
